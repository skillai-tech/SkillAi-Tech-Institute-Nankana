import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  fetchLatestWaWebVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
  type WASocket
} from '@whiskeysockets/baileys';
import path from 'node:path';
import fs from 'node:fs';
import pino from 'pino';
import QRCode from 'qrcode';

export type WhatsAppConnectionStatus = 'disconnected' | 'connecting' | 'qr_ready' | 'connected';

export interface WhatsAppPublicState {
  status: WhatsAppConnectionStatus;
  qrDataUrl: string | null;
  pairingCode: string | null;
  statusDetail: string | null;
  connectedPhone: string | null;
  connectedName: string | null;
  lastError: string | null;
  lastDisconnectCode: number | null;
  lastConnectedAt: number | null;
  hasSavedSession: boolean;
}

const AUTH_DIR = path.resolve(process.cwd(), '.baileys-auth');
const silentLogger = pino({ level: 'silent' });

let activeSocket: WASocket | null = null;
let activeSocketSeq = 0;
let reconnectTimer: NodeJS.Timeout | null = null;
let isStarting = false;
let manualDisconnect = false;
let pairingCodeFlowActive = false;
let saveCredsQueue: Promise<void> = Promise.resolve();

const state: WhatsAppPublicState = {
  status: 'disconnected',
  qrDataUrl: null,
  pairingCode: null,
  statusDetail: null,
  connectedPhone: null,
  connectedName: null,
  lastError: null,
  lastDisconnectCode: null,
  lastConnectedAt: null,
  hasSavedSession: false
};

function hasCredsFile(): boolean {
  try {
    return fs.existsSync(path.join(AUTH_DIR, 'creds.json'));
  } catch {
    return false;
  }
}

function clearAuthDirectory(): void {
  try {
    if (fs.existsSync(AUTH_DIR)) {
      fs.rmSync(AUTH_DIR, { recursive: true, force: true });
    }
  } catch {
    // Non-fatal
  }
}

async function resolveWaWebVersion(): Promise<[number, number, number]> {
  try {
    const webRes = await Promise.race([
      fetchLatestWaWebVersion({}),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000))
    ]);
    if (webRes && Array.isArray(webRes.version) && webRes.version.length === 3) {
      return webRes.version;
    }
  } catch {
    // Fallback below
  }
  try {
    const baileysRes = await fetchLatestBaileysVersion();
    if (Array.isArray(baileysRes.version) && baileysRes.version.length === 3) {
      return baileysRes.version;
    }
  } catch {
    // Fallback below
  }
  return [2, 3000, 1058888057];
}

export function normalizeWhatsAppDigits(rawPhone: string): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits.startsWith('00') ? digits.slice(2) : digits;
  if (normalized.startsWith('0') && normalized.length >= 10 && normalized.length <= 12) {
    normalized = `92${normalized.slice(1)}`;
  } else if (normalized.startsWith('3') && normalized.length === 10) {
    normalized = `92${normalized}`;
  }
  return normalized;
}

export function getWhatsAppStatus(): WhatsAppPublicState {
  return {
    ...state,
    hasSavedSession: hasCredsFile()
  };
}

export async function initWhatsAppIfPaired(): Promise<void> {
  if (hasCredsFile()) {
    await connectWhatsApp().catch(() => {});
  }
}

function closeSocketQuietly(sock: WASocket | null): void {
  if (!sock) return;
  try {
    sock.ev.removeAllListeners('connection.update');
    sock.ev.removeAllListeners('creds.update');
  } catch {
    // Ignore
  }
  try {
    sock.end(undefined);
  } catch {
    // Ignore
  }
}

export async function connectWhatsApp(options?: { fresh?: boolean }): Promise<WhatsAppPublicState> {
  const fresh = Boolean(options?.fresh);

  if (state.status === 'connected' && activeSocket && !fresh) {
    return getWhatsAppStatus();
  }

  if (fresh) {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    closeSocketQuietly(activeSocket);
    activeSocket = null;
    isStarting = false;
    pairingCodeFlowActive = false;
    clearAuthDirectory();
    state.qrDataUrl = null;
    state.pairingCode = null;
    state.lastError = null;
    state.lastDisconnectCode = null;
  }

  if (isStarting) {
    return getWhatsAppStatus();
  }

  isStarting = true;
  manualDisconnect = false;
  state.lastError = null;
  state.status = 'connecting';
  if (!state.statusDetail) {
    state.statusDetail = 'Connecting to WhatsApp servers...';
  }

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  try {
    await saveCredsQueue;
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state: authState, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const version = await resolveWaWebVersion();

    closeSocketQuietly(activeSocket);
    activeSocket = null;

    const sockSeq = ++activeSocketSeq;
    const sock = makeWASocket({
      version,
      auth: {
        creds: authState.creds,
        keys: makeCacheableSignalKeyStore(authState.keys, silentLogger)
      },
      logger: silentLogger,
      browser: Browsers.macOS('Chrome'),
      printQRInTerminal: false,
      markOnlineOnConnect: false,
      syncFullHistory: false,
      qrTimeout: 60_000,
      connectTimeoutMs: 60_000,
      defaultQueryTimeoutMs: 60_000
    });

    activeSocket = sock;

    sock.ev.on('creds.update', () => {
      if (sockSeq !== activeSocketSeq) return;
      saveCredsQueue = saveCredsQueue
        .then(() => saveCreds())
        .catch(() => {});
    });

    sock.ev.on('connection.update', async (update) => {
      if (sockSeq !== activeSocketSeq) return;
      const { connection, lastDisconnect, qr, isNewLogin } = update;

      if (isNewLogin) {
        state.statusDetail = 'QR scanned! Finalizing encrypted WhatsApp session...';
      }

      if (qr) {
        isStarting = false;
        // Do not overwrite phone pairing code screen if user requested 8-digit pairing code
        if (!pairingCodeFlowActive) {
          try {
            state.qrDataUrl = await QRCode.toDataURL(qr, {
              width: 300,
              margin: 2,
              color: { dark: '#030914', light: '#ffffff' }
            });
            state.status = 'qr_ready';
            state.statusDetail = 'Scan this QR code with WhatsApp -> Linked Devices -> Link a Device.';
            state.lastError = null;
          } catch {
            state.lastError = 'Failed to render WhatsApp QR code.';
          }
        }
      }

      if (connection === 'open') {
        isStarting = false;
        pairingCodeFlowActive = false;
        await saveCredsQueue;
        state.status = 'connected';
        state.qrDataUrl = null;
        state.pairingCode = null;
        state.statusDetail = 'Connected and ready to dispatch Fee Slips automatically.';
        state.lastError = null;
        state.lastDisconnectCode = null;
        state.lastConnectedAt = Date.now();
        const rawId = sock.user?.id || '';
        state.connectedPhone = rawId.split(':')[0]?.split('@')[0] || null;
        state.connectedName = sock.user?.name || 'SkillAI Official WhatsApp';
        state.hasSavedSession = true;
      }

      if (connection === 'close') {
        isStarting = false;
        await saveCredsQueue;

        const errObj = lastDisconnect?.error as
          | { output?: { statusCode?: number }; message?: string }
          | undefined;
        const statusCode = errObj?.output?.statusCode ?? null;
        const errMessage = errObj?.message || '';
        state.lastDisconnectCode = statusCode;

        activeSocket = null;
        state.qrDataUrl = null;
        state.connectedPhone = null;
        state.connectedName = null;

        const isLoggedOut =
          statusCode === DisconnectReason.loggedOut ||
          statusCode === 401 ||
          statusCode === DisconnectReason.forbidden ||
          statusCode === 403;

        const isRestartRequired =
          statusCode === DisconnectReason.restartRequired ||
          statusCode === 515 ||
          Boolean(authState.creds.me?.id && !isLoggedOut);

        if (manualDisconnect || isLoggedOut) {
          pairingCodeFlowActive = false;
          state.status = 'disconnected';
          state.pairingCode = null;
          state.statusDetail = null;
          if (isLoggedOut) {
            clearAuthDirectory();
            state.lastError = `WhatsApp session logged out or rejected (code ${statusCode ?? 401}). Generate a fresh QR code or link by phone number.`;
          }
          state.hasSavedSession = hasCredsFile();
          return;
        }

        state.status = 'connecting';
        if (isRestartRequired) {
          state.lastError = null;
          state.statusDetail = 'Pairing verified! Completing encrypted connection restart...';
        } else {
          state.statusDetail = `Reconnecting to WhatsApp (${errMessage || `code ${statusCode ?? 'network'}`})...`;
        }

        const delayMs = isRestartRequired ? 300 : 2000;
        if (!reconnectTimer) {
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connectWhatsApp().catch(() => {});
          }, delayMs);
        }
      }
    });

    return getWhatsAppStatus();
  } catch (err) {
    isStarting = false;
    state.status = 'disconnected';
    state.statusDetail = null;
    state.lastError = err instanceof Error ? err.message : 'Unable to initialize WhatsApp connection.';
    return getWhatsAppStatus();
  }
}

export async function requestWhatsAppPairingCode(rawPhone: string): Promise<WhatsAppPublicState> {
  const digits = normalizeWhatsAppDigits(rawPhone);
  if (digits.length < 10 || digits.length > 15) {
    throw new Error('Enter a valid WhatsApp phone number with country/city code (e.g. 0301-4870303).');
  }

  // Always start a clean unpaired socket for phone-number pairing
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  closeSocketQuietly(activeSocket);
  activeSocket = null;
  isStarting = false;
  clearAuthDirectory();
  pairingCodeFlowActive = true;
  state.qrDataUrl = null;
  state.pairingCode = null;
  state.lastError = null;
  state.status = 'connecting';
  state.statusDetail = `Requesting 8-digit pairing code for +${digits}...`;

  await connectWhatsApp();

  // Wait up to 8 seconds for socket WebSocket / noise handshake readiness
  const readyDeadline = Date.now() + 8000;
  while (Date.now() < readyDeadline) {
    const currentSock = activeSocket as WASocket | null;
    const currentStatus = getWhatsAppStatus();
    if (currentSock?.ws?.isOpen) break;
    if (currentStatus.status === 'disconnected' && currentStatus.lastError) break;
    await new Promise((r) => setTimeout(r, 250));
  }

  const sockForPairing = activeSocket as WASocket | null;
  if (!sockForPairing) {
    pairingCodeFlowActive = false;
    throw new Error(state.lastError || 'WhatsApp socket could not initialize. Please try again.');
  }

  // Wait brief extra moment if initial QR handshake hasn't emitted yet
  await new Promise((r) => setTimeout(r, 900));

  try {
    const code = await sockForPairing.requestPairingCode(digits);
    await saveCredsQueue;
    const formatted = code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
    state.pairingCode = formatted;
    state.qrDataUrl = null;
    state.status = 'qr_ready';
    state.statusDetail = `Enter pairing code ${formatted} in WhatsApp -> Linked Devices -> Link with phone number instead.`;
    state.lastError = null;
    return getWhatsAppStatus();
  } catch (err) {
    pairingCodeFlowActive = false;
    state.pairingCode = null;
    throw new Error(
      err instanceof Error ? err.message : 'WhatsApp refused pairing code request. Try QR Code or wait 60 seconds.'
    );
  }
}

export async function disconnectWhatsApp(): Promise<WhatsAppPublicState> {
  manualDisconnect = true;
  pairingCodeFlowActive = false;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (activeSocket) {
    try {
      await activeSocket.logout();
    } catch {
      closeSocketQuietly(activeSocket);
    }
    activeSocket = null;
  }

  clearAuthDirectory();
  isStarting = false;
  state.status = 'disconnected';
  state.qrDataUrl = null;
  state.pairingCode = null;
  state.statusDetail = null;
  state.connectedPhone = null;
  state.connectedName = null;
  state.lastError = null;
  state.lastDisconnectCode = null;
  state.hasSavedSession = false;

  return getWhatsAppStatus();
}

export interface SendWhatsAppSlipOptions {
  toPhone: string;
  slipPngBuffer: Buffer;
  caption: string;
  receiptBuffer?: Buffer | null;
  receiptMime?: string;
  receiptFileName?: string;
  studentId?: string;
}

export interface SendWhatsAppSlipResult {
  sent: boolean;
  jid?: string;
  reason?: string;
  error?: string;
  receiptForwarded?: boolean;
}

export async function sendWhatsAppFeeSlip(opts: SendWhatsAppSlipOptions): Promise<SendWhatsAppSlipResult> {
  if (!activeSocket || state.status !== 'connected') {
    return {
      sent: false,
      reason: 'whatsapp_not_connected',
      error: 'WhatsApp Baileys session is not paired yet. Connect by scanning QR code in Admin Dashboard.'
    };
  }

  const digits = normalizeWhatsAppDigits(opts.toPhone);
  if (digits.length < 10 || digits.length > 15) {
    return {
      sent: false,
      reason: 'invalid_phone',
      error: 'Invalid student WhatsApp phone number.'
    };
  }

  let targetJid = `${digits}@s.whatsapp.net`;
  try {
    const check = await activeSocket.onWhatsApp(digits);
    const first = Array.isArray(check) ? check[0] : undefined;
    if (first && first.exists === false) {
      return {
        sent: false,
        reason: 'not_on_whatsapp',
        error: `Number +${digits} is not registered on WhatsApp.`
      };
    }
    if (first?.jid) {
      targetJid = first.jid;
    }
  } catch {
    // Proceed with normalized JID if onWhatsApp preflight is temporarily unavailable
  }

  try {
    await activeSocket.sendMessage(targetJid, {
      image: opts.slipPngBuffer,
      mimetype: 'image/png',
      caption: opts.caption
    });

    let receiptForwarded = false;
    if (opts.receiptBuffer && opts.receiptBuffer.length > 0) {
      const mime = (opts.receiptMime || 'image/jpeg').toLowerCase();
      const safeName = opts.receiptFileName || `fee-receipt-${opts.studentId || 'student'}`;
      if (mime === 'application/pdf') {
        await activeSocket.sendMessage(targetJid, {
          document: opts.receiptBuffer,
          mimetype: 'application/pdf',
          fileName: safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`,
          caption: `📎 Official Fee Receipt Copy (${opts.studentId || 'SkillAI'}) — Archived in Google Drive`
        });
      } else {
        await activeSocket.sendMessage(targetJid, {
          image: opts.receiptBuffer,
          mimetype: mime === 'image/png' ? 'image/png' : 'image/jpeg',
          caption: `📎 Submitted Fee Receipt Copy (${opts.studentId || 'SkillAI'}) — Archived in Google Drive`
        });
      }
      receiptForwarded = true;
    }

    return {
      sent: true,
      jid: targetJid,
      receiptForwarded
    };
  } catch (err) {
    return {
      sent: false,
      reason: 'whatsapp_send_failed',
      error: err instanceof Error ? err.message : 'Failed to dispatch WhatsApp slip via Baileys.'
    };
  }
}

export async function sendWhatsAppTextMessage(
  toPhone: string,
  text: string
): Promise<{ sent: boolean; jid?: string; reason?: string; error?: string }> {
  if (!activeSocket || state.status !== 'connected') {
    return {
      sent: false,
      reason: 'whatsapp_not_connected',
      error: 'WhatsApp Baileys session is not connected.'
    };
  }

  const digits = normalizeWhatsAppDigits(toPhone);
  if (digits.length < 10 || digits.length > 15) {
    return { sent: false, reason: 'invalid_phone', error: 'Invalid phone number.' };
  }

  const targetJid = `${digits}@s.whatsapp.net`;
  try {
    await activeSocket.sendMessage(targetJid, { text });
    return { sent: true, jid: targetJid };
  } catch (err) {
    return {
      sent: false,
      reason: 'whatsapp_send_failed',
      error: err instanceof Error ? err.message : 'Failed to send WhatsApp message.'
    };
  }
}
