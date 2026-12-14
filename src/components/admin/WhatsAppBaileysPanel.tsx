import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageCircle,
  QrCode,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Send,
  Smartphone,
  Mail,
  KeyRound
} from 'lucide-react';

interface WhatsAppStatusPayload {
  status: 'disconnected' | 'connecting' | 'qr_ready' | 'connected';
  qrDataUrl: string | null;
  pairingCode: string | null;
  statusDetail: string | null;
  connectedPhone: string | null;
  connectedName: string | null;
  lastError: string | null;
  lastConnectedAt: number | null;
  hasSavedSession: boolean;
}

interface WhatsAppBaileysPanelProps {
  adminToken: string;
}

export const WhatsAppBaileysPanel: React.FC<WhatsAppBaileysPanelProps> = ({ adminToken }) => {
  const [waState, setWaState] = useState<WhatsAppStatusPayload>({
    status: 'disconnected',
    qrDataUrl: null,
    pairingCode: null,
    statusDetail: null,
    connectedPhone: null,
    connectedName: null,
    lastError: null,
    lastConnectedAt: null,
    hasSavedSession: false
  });
  const [smtpReady, setSmtpReady] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [pairingPhone, setPairingPhone] = useState('0301-4870303');
  const [requestingCode, setRequestingCode] = useState(false);
  const [testPhone, setTestPhone] = useState('0301-4870303');
  const [sendingTest, setSendingTest] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminToken) {
      headers['x-skillai-admin-token'] = adminToken;
    }
    return headers;
  }, [adminToken]);

  const applyServerState = (json: Record<string, unknown>) => {
    setWaState({
      status: (json.status as WhatsAppStatusPayload['status']) || 'disconnected',
      qrDataUrl: typeof json.qrDataUrl === 'string' ? json.qrDataUrl : null,
      pairingCode: typeof json.pairingCode === 'string' ? json.pairingCode : null,
      statusDetail: typeof json.statusDetail === 'string' ? json.statusDetail : null,
      connectedPhone: typeof json.connectedPhone === 'string' ? json.connectedPhone : null,
      connectedName: typeof json.connectedName === 'string' ? json.connectedName : null,
      lastError: typeof json.lastError === 'string' ? json.lastError : null,
      lastConnectedAt: typeof json.lastConnectedAt === 'number' ? json.lastConnectedAt : null,
      hasSavedSession: Boolean(json.hasSavedSession)
    });
  };

  const fetchStatus = useCallback(async () => {
    try {
      const [waResp, backendResp] = await Promise.all([
        fetch('/api/whatsapp/status', {
          headers: authHeaders(),
          credentials: 'same-origin'
        }),
        fetch('/api/admissions/backend-status')
      ]);

      if (backendResp.ok) {
        const bJson = await backendResp.json();
        setSmtpReady(Boolean(bJson?.smtpConfigured));
      }

      if (waResp.ok) {
        const json = await waResp.json();
        applyServerState(json);
      } else if (waResp.status === 401) {
        setNotice({
          type: 'err',
          text: 'Admin server session expired. Please Sign Out and Sign In again to manage WhatsApp pairing.'
        });
      }
    } catch {
      // Non-fatal
    }
  }, [authHeaders]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Poll every 1.5s while QR/pairing code is displayed or socket is restarting after scan (515)
  useEffect(() => {
    if (waState.status !== 'qr_ready' && waState.status !== 'connecting') return;
    const timer = window.setInterval(() => {
      fetchStatus();
    }, 1500);
    return () => window.clearInterval(timer);
  }, [waState.status, fetchStatus]);

  const handleConnect = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const resp = await fetch('/api/whatsapp/connect', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin',
        body: JSON.stringify({ fresh: true })
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setNotice({ type: 'err', text: json?.error || 'Could not start WhatsApp QR session.' });
      } else {
        applyServerState(json);
      }
    } catch {
      setNotice({ type: 'err', text: 'Network error while connecting Baileys WhatsApp.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPairingCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestingCode(true);
    setNotice(null);
    try {
      const resp = await fetch('/api/whatsapp/pairing-code', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin',
        body: JSON.stringify({ phone: pairingPhone })
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setNotice({ type: 'err', text: json?.error || 'Could not generate 8-digit pairing code.' });
      } else {
        applyServerState(json);
        setNotice({
          type: 'ok',
          text: `Pairing code ${json.pairingCode} ready! Enter it in WhatsApp -> Linked Devices -> Link with phone number instead.`
        });
      }
    } catch {
      setNotice({ type: 'err', text: 'Network error while requesting WhatsApp pairing code.' });
    } finally {
      setRequestingCode(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const resp = await fetch('/api/whatsapp/disconnect', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin'
      });
      const json = await resp.json().catch(() => ({}));
      if (resp.ok) {
        applyServerState(json);
        setNotice({ type: 'ok', text: 'WhatsApp device unlinked cleanly.' });
      } else {
        setNotice({ type: 'err', text: json?.error || 'Could not unlink device.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTest(true);
    setNotice(null);
    try {
      const resp = await fetch('/api/whatsapp/test', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'same-origin',
        body: JSON.stringify({ toPhone: testPhone })
      });
      const json = await resp.json().catch(() => ({}));
      if (resp.ok && json?.ok) {
        setNotice({
          type: 'ok',
          text: `Sample Official Fee Paid Slip PNG sent on WhatsApp to ${testPhone}!`
        });
      } else {
        setNotice({ type: 'err', text: json?.error || 'Test WhatsApp dispatch failed.' });
      }
    } catch {
      setNotice({ type: 'err', text: 'Network error sending test WhatsApp slip.' });
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-[#061226] border border-emerald-500/35 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-300">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-display">
              WhatsApp (Baileys) &amp; Gmail Auto-Slip Engine
            </h3>
            <p className="text-[11px] text-slate-400">
              Automatically dispatches Official Fee Paid Slip + Google Drive Receipt + Login Credentials on admission
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono ${
              smtpReady
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
            }`}
          >
            <Mail className="w-3 h-3" />
            {smtpReady === null ? 'Checking SMTP...' : smtpReady ? 'Nodemailer SMTP Ready' : 'SMTP Needs Env Keys'}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono ${
              waState.status === 'connected'
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : waState.status === 'qr_ready'
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : waState.status === 'connecting'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                waState.status === 'connected'
                  ? 'bg-emerald-400 animate-pulse'
                  : waState.status === 'qr_ready' || waState.status === 'connecting'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-slate-500'
              }`}
            />
            {waState.status === 'connected'
              ? `Connected (+${waState.connectedPhone || 'WhatsApp'})`
              : waState.status === 'qr_ready'
              ? waState.pairingCode
                ? 'Enter Pairing Code'
                : 'Scan QR Code'
              : waState.status === 'connecting'
              ? 'Connecting...'
              : 'Disconnected'}
          </span>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl border flex items-start gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {waState.statusDetail && waState.status !== 'connected' && !waState.lastError && (
        <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/35 text-cyan-200 text-[11px] flex items-center gap-2">
          <RefreshCw className={`w-3.5 h-3.5 shrink-0 text-cyan-400 ${waState.status === 'connecting' ? 'animate-spin' : ''}`} />
          <span>{waState.statusDetail}</span>
        </div>
      )}

      {waState.lastError && (
        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/35 text-amber-200 text-[11px] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{waState.lastError}</span>
        </div>
      )}

      {/* QR Code Pairing View */}
      {waState.status === 'qr_ready' && waState.qrDataUrl && !waState.pairingCode && (
        <div className="p-4 rounded-2xl bg-[#030914] border border-cyan-500/35 flex flex-col sm:flex-row items-center gap-5">
          <div className="p-3 bg-white rounded-2xl shadow-lg shrink-0">
            <img
              src={waState.qrDataUrl}
              alt="Scan WhatsApp Baileys QR Code"
              className="w-48 h-48 object-contain"
            />
          </div>
          <div className="space-y-2 text-xs text-slate-300">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              Scan QR Code to Link Institute WhatsApp
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-[11.5px]">
              <li>Open <strong>WhatsApp</strong> on your institute phone (e.g. 0301-4870303).</li>
              <li>Tap <strong>Settings / Menu &rarr; Linked Devices &rarr; Link a Device</strong>.</li>
              <li>Scan this QR code — after scanning, keep this window open for 3–5 seconds while the encrypted session completes.</li>
            </ol>
          </div>
        </div>
      )}

      {/* 8-Digit Phone Number Pairing Code View */}
      {waState.status === 'qr_ready' && waState.pairingCode && (
        <div className="p-5 rounded-2xl bg-[#030914] border border-amber-400/45 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-2 text-xs text-slate-300">
            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-amber-400" />
              Link Without Camera — 8-Digit Pairing Code
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-[11.5px]">
              <li>Open <strong>WhatsApp</strong> on your phone &rarr; <strong>Linked Devices &rarr; Link a Device</strong>.</li>
              <li>Tap <strong>&ldquo;Link with phone number instead&rdquo;</strong> at the bottom of the camera screen.</li>
              <li>Enter this 8-character code exactly as shown:</li>
            </ol>
          </div>
          <div className="px-6 py-4 rounded-2xl bg-[#071630] border border-amber-400/60 text-center shrink-0">
            <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold block mb-1">
              WhatsApp Linking Code
            </span>
            <span className="font-mono text-2xl sm:text-3xl font-extrabold tracking-widest text-white">
              {waState.pairingCode}
            </span>
          </div>
        </div>
      )}

      {/* Alternative Phone-Number Pairing Form (Available whenever not connected) */}
      {waState.status !== 'connected' && (
        <form
          onSubmit={handleRequestPairingCode}
          className="p-3.5 rounded-xl bg-[#030914] border border-slate-800 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1 space-y-1">
            <label className="block font-semibold text-slate-300 text-[11px]">
              Alternative: Link via Phone Number Code (No QR Scan Needed)
            </label>
            <input
              type="tel"
              value={pairingPhone}
              onChange={(e) => setPairingPhone(e.target.value)}
              placeholder="0301-4870303"
              className="w-full bg-[#061226] border border-slate-700 focus:border-cyan-400 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={requestingCode || loading}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{requestingCode ? 'Generating Code...' : 'Get 8-Digit Link Code'}</span>
          </button>
        </form>
      )}

      {/* Connected State + Test Tool */}
      {waState.status === 'connected' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
          <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
            <p className="font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Live Auto-Slip Dispatch Active
            </p>
            <p className="text-slate-300 text-[11.5px]">
              Linked Account: <strong className="text-white">{waState.connectedName}</strong> (+{waState.connectedPhone})
            </p>
            <p className="text-slate-400 text-[11px]">
              Every new admission now automatically receives the branded Official Fee Paid Slip PNG, Google Drive receipt copy, fee balance, and portal login details on WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSendTest} className="p-3.5 rounded-xl bg-[#030914] border border-slate-800 space-y-2">
            <label className="block font-semibold text-slate-300 text-[11px]">
              Send Test Official Fee Slip PNG via Baileys
            </label>
            <div className="flex items-center gap-2">
              <input
                type="tel"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="0301-4870303"
                className="flex-1 bg-[#061226] border border-slate-700 focus:border-emerald-400 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingTest}
                className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingTest ? 'Sending...' : 'Test Slip'}</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {waState.status !== 'connected' && (
          <button
            type="button"
            onClick={handleConnect}
            disabled={loading || requestingCode}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <QrCode className="w-4 h-4" />
            <span>{loading ? 'Starting Baileys...' : waState.qrDataUrl ? 'Regenerate Fresh QR Code' : 'Connect WhatsApp (Generate QR)'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={fetchStatus}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Status</span>
        </button>

        {(waState.status === 'connected' || waState.hasSavedSession) && (
          <button
            type="button"
            onClick={handleDisconnect}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/70 border border-rose-500/35 text-rose-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Unlink WhatsApp</span>
          </button>
        )}
      </div>
    </div>
  );
};
