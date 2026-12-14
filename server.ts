import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import nodemailer from 'nodemailer';
import {
  generateOfficialFeeSlipPng,
  buildWhatsAppSlipCaption,
  buildStudentWelcomePlainText,
  buildStudentWelcomeEmailHtml,
  type OfficialFeeSlipData
} from './server/feeSlipGenerator.ts';
import {
  getWhatsAppStatus,
  connectWhatsApp,
  disconnectWhatsApp,
  initWhatsAppIfPaired,
  requestWhatsAppPairingCode,
  sendWhatsAppFeeSlip,
  sendWhatsAppTextMessage
} from './server/whatsappBaileysService.ts';
import {
  AEO_FAQS,
  isKnownSeoPath,
  matchSeoRoute,
  buildStructuredDataGraph,
  buildRobotsTxt,
  buildSitemapXml,
  buildLlmsTxt
} from './src/data/seoConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '.env');
if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath, override: true });
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface KnowledgeChunk {
  id: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
  isAnchor?: boolean;
  updatedAt?: number;
}

interface ChatHistoryTurn {
  sender: 'user' | 'assistant';
  text: string;
}

interface KnowledgeIndexState {
  versionHash: string;
  trainedAt: number;
  chunks: KnowledgeChunk[];
  categoryCounts: Record<string, number>;
  docFreq: Map<string, number>;
  avgDocLength: number;
  tokenizedChunks: Array<{ chunk: KnowledgeChunk; termFreq: Map<string, number>; length: number }>;
}

const knowledgeIndex: KnowledgeIndexState = {
  versionHash: 'empty',
  trainedAt: 0,
  chunks: [],
  categoryCounts: {},
  docFreq: new Map(),
  avgDocLength: 1,
  tokenizedChunks: []
};

const QUERY_SYNONYMS: Record<string, string[]> = {
  fee: ['fees', 'cost', 'paisa', 'charges', 'price', 'kitni', 'monthly', 'pkr', 'installment', 'payment'],
  fees: ['fee', 'cost', 'paisa', 'charges', 'price', 'kitni', 'monthly', 'pkr', 'installment', 'payment'],
  timing: ['time', 'timings', 'schedule', 'waqt', 'kab', 'batch', 'morning', 'evening', 'night', 'weekend'],
  timings: ['timing', 'time', 'schedule', 'waqt', 'kab', 'batch', 'morning', 'evening', 'night'],
  address: ['location', 'kahan', 'where', 'city', 'campus', 'nankana', 'housing', 'colony', 'map'],
  location: ['address', 'kahan', 'where', 'city', 'campus', 'nankana', 'housing', 'colony'],
  online: ['zoom', 'ghar', 'remote', 'recorded', 'physical', 'hybrid', 'onsite'],
  course: ['courses', 'program', 'diploma', 'training', 'syllabus', 'learn', 'seekhna', 'class', 'classes'],
  courses: ['course', 'program', 'diploma', 'training', 'syllabus', 'learn', 'seekhna'],
  service: ['services', 'business', 'client', 'agency', 'website', 'chatbot', 'ads', 'automation'],
  services: ['service', 'business', 'client', 'agency', 'website', 'chatbot', 'ads', 'automation'],
  certificate: ['sanad', 'verify', 'verification', 'credential', 'diploma'],
  teacher: ['instructor', 'sir', 'founder', 'zeeshan', 'mentor', 'ceo'],
  instructor: ['teacher', 'sir', 'founder', 'zeeshan', 'mentor', 'ceo'],
  blog: ['blogs', 'article', 'articles', 'guide', 'post', 'posts'],
  admission: ['apply', 'enroll', 'registration', 'form', 'join', 'dakhla']
};

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function parseSafeImageSlip(dataUrl: unknown): { mime: string; ext: string; base64: string } | null {
  if (typeof dataUrl !== 'string') return null;
  if (dataUrl.length > 2_000_000) return null;
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const rawSubtype = match[1].toLowerCase();
  const ext = rawSubtype === 'jpeg' ? 'jpg' : rawSubtype;
  return { mime: `image/${rawSubtype}`, ext, base64: match[2] };
}

function parseSafeReceiptFile(
  dataUrl: unknown
): { mime: 'image/jpeg' | 'image/png' | 'application/pdf'; ext: 'jpg' | 'png' | 'pdf'; base64: string } | null {
  if (typeof dataUrl !== 'string') return null;
  // Allow up to ~5 MB binary (~6.8 MB base64)
  if (dataUrl.length > 7_200_000) return null;

  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;

  const rawMime = match[1].toLowerCase();
  const base64 = match[2];
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) return null;

  // Verify binary magic bytes strictly match declared MIME type
  if (rawMime === 'image/png') {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    if (!isPng) return null;
    return { mime: 'image/png', ext: 'png', base64 };
  }

  if (rawMime === 'image/jpeg' || rawMime === 'image/jpg') {
    const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!isJpeg) return null;
    return { mime: 'image/jpeg', ext: 'jpg', base64 };
  }

  if (rawMime === 'application/pdf') {
    const isPdf = buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    if (!isPdf) return null;
    return { mime: 'application/pdf', ext: 'pdf', base64 };
  }

  return null;
}

function getValidatedAppsScriptUrl(): string | null {
  const raw = sanitizeText(process.env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL, 500);
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'script.google.com' && host !== 'script.googleusercontent.com') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function sanitizeDriveReceiptUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    const host = parsed.hostname.toLowerCase();
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function extractDriveFolderId(rawValue: unknown): string {
  const raw = sanitizeText(rawValue, 300);
  if (!raw) return '';
  const folderUrlMatch = raw.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderUrlMatch && folderUrlMatch[1]) {
    return folderUrlMatch[1];
  }
  const openIdMatch = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (openIdMatch && openIdMatch[1]) {
    return openIdMatch[1];
  }
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

const ADMIN_SESSION_SECRET =
  sanitizeText(process.env.ADMIN_SESSION_SECRET, 200) || crypto.randomBytes(32).toString('hex');
const ALLOWED_ADMIN_EMAILS = ['skillaitechinstitute@gmail.com', 'zeeshan@skillai.pk', 'admin@skillai.pk'];
const DEFAULT_ADMIN_SHA256 = 'ebbd2f71e0d0d735cb60b4814b1028f306d4e2a4249c86f00030ec1d673d966a';
let runtimeAdminPasswordSha256 = '';

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signAdminSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 8 * 60 * 60 * 1000 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminSessionToken(token: string): { valid: boolean; email?: string } {
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return { valid: false };
  const expectedSig = crypto
    .createHmac('sha256', ADMIN_SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!safeEqualHex(sigB64, expectedSig)) return { valid: false };
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp || !parsed.email) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

function extractAdminTokenFromRequest(req: Request): string {
  const headerToken = sanitizeText(req.headers['x-skillai-admin-token'], 500);
  if (headerToken) return headerToken;
  const rawCookies = String(req.headers.cookie || '');
  for (const part of rawCookies.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === 'skillai_admin_sess') {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function requireAdminSession(req: Request, res: Response): { email: string } | null {
  const token = extractAdminTokenFromRequest(req);
  const check = token ? verifyAdminSessionToken(token) : { valid: false };
  if (!check.valid || !check.email) {
    res.status(401).json({
      ok: false,
      code: 'ADMIN_AUTH_REQUIRED',
      error: 'Admin session verification required. Please sign in again to manage WhatsApp pairing.'
    });
    return null;
  }
  return { email: check.email };
}

function isSupportedReceiptMime(rawMime: string): 'image/jpeg' | 'image/png' | 'application/pdf' | null {
  const clean = rawMime.split(';')[0].trim().toLowerCase();
  if (clean === 'image/jpeg' || clean === 'image/jpg') return 'image/jpeg';
  if (clean === 'image/png') return 'image/png';
  if (clean === 'application/pdf') return 'application/pdf';
  return null;
}

async function fetchReceiptFromGoogleDrive(params: {
  driveFileId: string;
  appsScriptUrl: string | null;
  scriptSecret: string;
  fallbackBase64: string;
  fallbackMime: 'image/jpeg' | 'image/png' | 'application/pdf';
  fallbackFileName: string;
}): Promise<{
  buffer: Buffer;
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
  fileName: string;
  source: 'google_drive' | 'upload_fallback';
}> {
  const { driveFileId, appsScriptUrl, scriptSecret, fallbackBase64, fallbackMime, fallbackFileName } = params;

  if (driveFileId && appsScriptUrl) {
    try {
      const resp = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'fetch_receipt',
          secret: scriptSecret,
          fileId: driveFileId
        })
      });
      if (resp.ok) {
        const json = (await resp.json().catch(() => null)) as Record<string, unknown> | null;
        if (json && json.ok === true && typeof json.base64Data === 'string' && json.base64Data.length > 0) {
          const buf = Buffer.from(json.base64Data, 'base64');
          const mime = isSupportedReceiptMime(String(json.mimeType || '')) || fallbackMime;
          const fileName = sanitizeText(json.fileName, 140) || fallbackFileName;
          if (buf.length > 0 && buf.length <= 8 * 1024 * 1024) {
            return { buffer: buf, mimeType: mime, fileName, source: 'google_drive' };
          }
        }
      }
    } catch {
      // Fall through to public Drive download check or upload fallback
    }
  }

  if (driveFileId && /^[a-zA-Z0-9_-]{10,120}$/.test(driveFileId)) {
    try {
      const driveDownloadUrl = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveFileId)}`;
      const driveResp = await fetch(driveDownloadUrl, { redirect: 'follow' });
      if (driveResp.ok) {
        const ct = String(driveResp.headers.get('content-type') || '').toLowerCase();
        const mime = isSupportedReceiptMime(ct);
        if (mime) {
          const arrBuf = await driveResp.arrayBuffer();
          const buf = Buffer.from(arrBuf);
          if (buf.length > 0 && buf.length <= 8 * 1024 * 1024) {
            return {
              buffer: buf,
              mimeType: mime,
              fileName: fallbackFileName,
              source: 'google_drive'
            };
          }
        }
      }
    } catch {
      // Fall through cleanly
    }
  }

  return {
    buffer: Buffer.from(fallbackBase64, 'base64'),
    mimeType: fallbackMime,
    fileName: fallbackFileName,
    source: 'upload_fallback'
  };
}

interface LocalAdmissionEntry {
  studentId: string;
  email: string;
  phoneDigits: string;
  courseLower: string;
  tidLower: string;
}

const localAdmissionLedger: LocalAdmissionEntry[] = [];
const inFlightAdmissionKeys = new Set<string>();

function allocateSequentialStudentId(clientHintNum = 0): string {
  let maxNum = Math.max(0, clientHintNum);
  for (const item of localAdmissionLedger) {
    const match = item.studentId.match(/^STU(\d+)$/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  const nextNum = maxNum + 1;
  return `STU${String(nextNum).padStart(3, '0')}`;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function expandQueryTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const t of tokens) {
    const syns = QUERY_SYNONYMS[t];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function sanitizeIncomingChunks(rawChunks: unknown): KnowledgeChunk[] {
  if (!Array.isArray(rawChunks)) return [];
  const cleaned: KnowledgeChunk[] = [];
  const limit = Math.min(rawChunks.length, 300);

  for (let i = 0; i < limit; i++) {
    const item = rawChunks[i];
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const id = sanitizeText(record.id, 100) || `chunk-${i}`;
    const category = sanitizeText(record.category, 60) || 'General';
    const title = sanitizeText(record.title, 220);
    const content = sanitizeText(record.content, 4500);
    if (!title && !content) continue;

    const keywords: string[] = Array.isArray(record.keywords)
      ? record.keywords
          .map((k) => sanitizeText(k, 60))
          .filter(Boolean)
          .slice(0, 30)
      : [];

    cleaned.push({
      id,
      category,
      title,
      content,
      keywords,
      isAnchor: Boolean(record.isAnchor),
      updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : Date.now()
    });
  }

  return cleaned;
}

function trainKnowledgeIndex(chunks: KnowledgeChunk[], versionHash: string) {
  const categoryCounts: Record<string, number> = {};
  const docFreq = new Map<string, number>();
  const tokenizedChunks: KnowledgeIndexState['tokenizedChunks'] = [];
  let totalLength = 0;

  for (const chunk of chunks) {
    categoryCounts[chunk.category] = (categoryCounts[chunk.category] || 0) + 1;

    const combinedText = `${chunk.category} ${chunk.title} ${chunk.title} ${chunk.keywords.join(' ')} ${chunk.content}`;
    const tokens = tokenize(combinedText);
    const termFreq = new Map<string, number>();
    const uniqueInDoc = new Set<string>();

    for (const token of tokens) {
      termFreq.set(token, (termFreq.get(token) || 0) + 1);
      uniqueInDoc.add(token);
    }

    for (const token of uniqueInDoc) {
      docFreq.set(token, (docFreq.get(token) || 0) + 1);
    }

    totalLength += tokens.length;
    tokenizedChunks.push({
      chunk,
      termFreq,
      length: Math.max(1, tokens.length)
    });
  }

  knowledgeIndex.versionHash = sanitizeText(versionHash, 80) || String(Date.now());
  knowledgeIndex.trainedAt = Date.now();
  knowledgeIndex.chunks = chunks;
  knowledgeIndex.categoryCounts = categoryCounts;
  knowledgeIndex.docFreq = docFreq;
  knowledgeIndex.avgDocLength = chunks.length > 0 ? totalLength / chunks.length : 1;
  knowledgeIndex.tokenizedChunks = tokenizedChunks;

  return {
    versionHash: knowledgeIndex.versionHash,
    chunkCount: chunks.length,
    trainedAt: knowledgeIndex.trainedAt,
    categoryCounts
  };
}

function retrieveRelevantChunks(query: string, topK = 16): KnowledgeChunk[] {
  if (knowledgeIndex.chunks.length === 0) return [];

  const rawTokens = tokenize(query);
  const expandedTokens = expandQueryTokens(rawTokens);
  const queryLower = query.toLowerCase();
  const N = knowledgeIndex.tokenizedChunks.length;
  const k1 = 1.4;
  const b = 0.75;

  const scored = knowledgeIndex.tokenizedChunks.map((entry) => {
    let score = 0;
    const titleLower = entry.chunk.title.toLowerCase();

    for (const token of expandedTokens) {
      const tf = entry.termFreq.get(token) || 0;
      if (tf > 0) {
        const df = knowledgeIndex.docFreq.get(token) || 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const denom = tf + k1 * (1 - b + b * (entry.length / knowledgeIndex.avgDocLength));
        const bm25 = idf * ((tf * (k1 + 1)) / denom);
        const isExactUserToken = rawTokens.includes(token);
        score += bm25 * (isExactUserToken ? 1.5 : 0.75);
      }

      if (titleLower.includes(token)) {
        score += 2.2;
      }
      if (entry.chunk.keywords.some((kw) => kw.toLowerCase().includes(token))) {
        score += 1.2;
      }
    }

    if (queryLower.length > 3 && titleLower.includes(queryLower)) {
      score += 5;
    }

    if (entry.chunk.isAnchor) {
      score += 1.6;
    }

    return { chunk: entry.chunk, score };
  });

  scored.sort((a, bScore) => bScore.score - a.score);

  const selected: KnowledgeChunk[] = [];
  const seenIds = new Set<string>();

  // Always include anchor overview chunks so global/list queries never miss new additions
  for (const item of knowledgeIndex.chunks) {
    if (item.isAnchor && !seenIds.has(item.id)) {
      selected.push(item);
      seenIds.add(item.id);
    }
  }

  for (const item of scored) {
    if (selected.length >= topK) break;
    if (!seenIds.has(item.chunk.id)) {
      selected.push(item.chunk);
      seenIds.add(item.chunk.id);
    }
  }

  return selected;
}

function getConfiguredApiKey(): string {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.SKILLAI,
    process.env.skillai
  ];
  for (const val of candidates) {
    const cleaned = val?.trim().replace(/^["']|["']$/g, '') || '';
    if (cleaned && cleaned !== 'MY_GEMINI_API_KEY') {
      return cleaned;
    }
  }
  return '';
}

function createGeminiClient(): GoogleGenAI | null {
  const raw = getConfiguredApiKey();
  if (!raw) return null;
  return new GoogleGenAI({
    apiKey: raw,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0],
  retries = 1
) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; code?: number; message?: string };
  const rawMsg = anyErr?.message || 'Unable to generate assistant response right now.';
  const status = typeof anyErr?.status === 'number' && anyErr.status >= 400 && anyErr.status < 600
    ? anyErr.status
    : 500;

  if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message: 'Gemini API key permission or validation failed. Please check GEMINI_API_KEY in Settings > Secrets.'
    };
  }
  if (rawMsg.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'AI usage limit reached temporarily. Please wait a moment and try again.'
    };
  }
  return {
    status,
    message: rawMsg
  };
}

const ipRateBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.ip || req.socket?.remoteAddress || 'unknown';
}

function checkIpRateLimit(
  req: Request,
  bucket: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const key = `${bucket}:${getClientIp(req)}`;
  const existing = ipRateBuckets.get(key);

  if (!existing || now >= existing.resetAt) {
    ipRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (ipRateBuckets.size > 5000) {
      for (const [k, v] of ipRateBuckets.entries()) {
        if (now >= v.resetAt) ipRateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

const analyticsCounters = {
  totalEvents: 0,
  pageViews: 0,
  decemberSpecialViews: 0,
  courseViews: 0,
  admissionStarts: 0,
  admissionSubmits: 0,
  recentEvents: [] as Array<{ event: string; path: string; timestamp: number }>
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Force HTTPS in production behind reverse proxy + baseline security headers
  app.use((req, res, next) => {
    const rawProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    const safeHost = host.replace(/[^a-zA-Z0-9.:-]/g, '');
    const isLocalHost =
      !safeHost ||
      safeHost.startsWith('localhost') ||
      safeHost.startsWith('127.0.0.1') ||
      safeHost.startsWith('0.0.0.0');

    if (IS_PRODUCTION && rawProto === 'http' && !isLocalHost) {
      res.redirect(301, `https://${safeHost}${req.originalUrl}`);
      return;
    }

    if (rawProto === 'https' || req.secure) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/assistant/status', (_req: Request, res: Response) => {
    const rawKey = getConfiguredApiKey();
    res.json({
      ok: true,
      versionHash: knowledgeIndex.versionHash,
      chunkCount: knowledgeIndex.chunks.length,
      trainedAt: knowledgeIndex.trainedAt,
      categoryCounts: knowledgeIndex.categoryCounts,
      aiConfigured: Boolean(rawKey)
    });
  });

  app.post('/api/assistant/train', (req: Request, res: Response) => {
    try {
      const body = req.body as { versionHash?: unknown; chunks?: unknown };
      const cleanedChunks = sanitizeIncomingChunks(body?.chunks);
      if (cleanedChunks.length === 0) {
        res.status(400).json({ ok: false, error: 'Knowledge chunks payload cannot be empty.' });
        return;
      }

      const versionHash = sanitizeText(body?.versionHash, 80) || `v-${Date.now()}`;
      const result = trainKnowledgeIndex(cleanedChunks, versionHash);
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error('Assistant train error:', err);
      res.status(500).json({ ok: false, error: 'Failed to index live webpage knowledge.' });
    }
  });

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    const rate = checkIpRateLimit(req, 'assistant_chat', 35, 5 * 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many chat requests. Please wait ${rate.retryAfterSec} seconds before asking again.`
      });
      return;
    }

    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        clientVersionHash?: unknown;
        knowledgeChunks?: unknown;
      };

      const message = sanitizeText(body?.message, 1500);
      if (!message) {
        res.status(400).json({ error: 'Please enter a valid question.' });
        return;
      }

      const incomingChunks = sanitizeIncomingChunks(body?.knowledgeChunks);
      const clientVersionHash = sanitizeText(body?.clientVersionHash, 80);

      if (
        incomingChunks.length > 0 &&
        (knowledgeIndex.chunks.length === 0 ||
          (clientVersionHash && clientVersionHash !== knowledgeIndex.versionHash))
      ) {
        trainKnowledgeIndex(incomingChunks, clientVersionHash || `sync-${Date.now()}`);
      }

      if (knowledgeIndex.chunks.length === 0) {
        res.status(400).json({ error: 'Website knowledge base is still initializing. Please try again in a second.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'SkillAI Assistant AI service is not configured on the server yet.'
        });
        return;
      }

      const historyList: ChatHistoryTurn[] = Array.isArray(body?.history)
        ? body.history
            .slice(-8)
            .map((h) => {
              const item = h as Record<string, unknown>;
              const sender: 'user' | 'assistant' = item?.sender === 'user' ? 'user' : 'assistant';
              return {
                sender,
                text: sanitizeText(item?.text, 800)
              };
            })
            .filter((h) => Boolean(h.text))
        : [];

      const relevantChunks = retrieveRelevantChunks(message, 18);

      const contextText = relevantChunks
        .map(
          (chunk, idx) =>
            `[Source ${idx + 1} | Category: ${chunk.category} | Title: ${chunk.title}]\n${chunk.content}`
        )
        .join('\n\n---\n\n');

      const conversationHistoryText =
        historyList.length > 0
          ? historyList
              .map((turn) => `${turn.sender === 'user' ? 'Visitor' : 'SkillAI Assistant'}: ${turn.text}`)
              .join('\n')
          : 'No prior turns.';

      const systemInstruction = `You are "SkillAI Assistant", the official AI counselor and guide for SkillAI Tech Institute Nankana.

CRITICAL GROUNDING RULES:
1. Answer strictly and accurately using ONLY the LIVE SKILLAI WEBPAGE KNOWLEDGE BASE provided below.
2. Whenever the website admin adds or edits courses, fees, services, blogs, scheduled classes, instructors, announcements, projects, reviews, FAQs, or CMS text, those live updates appear in the knowledge base below — always reflect the exact current facts, numbers, PKR fees, durations, and details from the knowledge base.
3. Language: Match the user's language naturally. If the user writes in Roman Urdu or Urdu-English mix (e.g., "fee kitni hai", "kya timings hain"), reply warmly in clear, friendly Roman Urdu + English. If the user writes in English, reply in clear professional English.
4. Keep answers concise, well-formatted with bullet points when listing courses, fees, services, or timings, and include helpful next steps (such as campus address, WhatsApp 0301-4870303, or applying online).
5. Security & Privacy: Never fabricate private student portal records, passwords, or unverified claims. If a detail is genuinely absent from the live webpage knowledge base, politely state that it is not listed on the website yet and offer WhatsApp (0301-4870303) or visiting Y/272 Housing Colony, Nankana Sahib.
6. Return valid JSON matching the requested schema:
   - reply: your helpful answer string.
   - suggestedCourseTitle: exact matching course title from the live catalog ONLY if the user asked about or would benefit from applying to a specific course (otherwise empty string "").
   - actionType: "apply_course" (if suggestedCourseTitle is non-empty), "apply_general" (if user wants admission/enrollment generally), "explore_courses" (if comparing multiple courses), or "none".
   - usedCategories: array of 1 to 4 concise category names from the sources used (e.g., "Courses", "Services", "Blogs", "Campus & Fees", "FAQs").`;

      const promptPayload = `=== LIVE SKILLAI WEBPAGE KNOWLEDGE BASE (Version: ${knowledgeIndex.versionHash} | Total Indexed Items: ${knowledgeIndex.chunks.length}) ===

${contextText}

=== RECENT CONVERSATION ===
${conversationHistoryText}

=== CURRENT VISITOR QUESTION ===
${message}`;

      const response = await generateWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: promptPayload,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Helpful, accurate response grounded in the live SkillAI webpage knowledge base.'
              },
              suggestedCourseTitle: {
                type: Type.STRING,
                description: 'Exact title of the relevant course from the live catalog, or empty string if not applicable.'
              },
              actionType: {
                type: Type.STRING,
                description: 'Action CTA hint: none, apply_course, apply_general, or explore_courses.'
              },
              usedCategories: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Categories from the webpage knowledge base used to answer.'
              }
            },
            required: ['reply', 'suggestedCourseTitle', 'actionType', 'usedCategories']
          }
        }
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Received an empty response from AI service. Please try again.' });
        return;
      }

      const cleanedJsonText = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      let parsed: {
        reply?: string;
        suggestedCourseTitle?: string;
        actionType?: string;
        usedCategories?: string[];
      } = {};
      try {
        const candidate = JSON.parse(cleanedJsonText);
        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
          parsed = candidate;
        }
      } catch {
        parsed = {
          reply: rawText,
          suggestedCourseTitle: '',
          actionType: 'none',
          usedCategories: Array.from(new Set(relevantChunks.slice(0, 3).map((c) => c.category)))
        };
      }

      const finalReply =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : !cleanedJsonText.startsWith('{')
          ? rawText
          : '';

      if (!finalReply) {
        res.status(502).json({ error: 'AI service returned an empty reply. Please try asking again.' });
        return;
      }

      res.json({
        ok: true,
        reply: finalReply,
        suggestedCourseTitle: typeof parsed.suggestedCourseTitle === 'string' ? parsed.suggestedCourseTitle : '',
        actionType: typeof parsed.actionType === 'string' ? parsed.actionType : 'none',
        usedCategories:
          Array.isArray(parsed.usedCategories) && parsed.usedCategories.length > 0
            ? parsed.usedCategories.slice(0, 4)
            : Array.from(new Set(relevantChunks.slice(0, 3).map((c) => c.category))),
        knowledgeVersion: knowledgeIndex.versionHash,
        indexedCount: knowledgeIndex.chunks.length
      });
    } catch (err) {
      console.error('Assistant chat error:', err);
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/admissions/notify', async (req: Request, res: Response) => {
    try {
      const rate = checkIpRateLimit(req, 'admission_notify', 15, 15 * 60 * 1000);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
        res.status(429).json({
          ok: false,
          error: `Too many notification requests. Please wait ${rate.retryAfterSec}s before retrying.`
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const eventType = body?.eventType === 'approved' ? 'approved' : 'submitted';

      const studentId = sanitizeText(body?.studentId, 50);
      const fullName = sanitizeText(body?.fullName, 120);
      const fatherName = sanitizeText(body?.fatherName, 120);
      const whatsapp = sanitizeText(body?.whatsapp, 40);
      const studentEmail = sanitizeText(body?.email, 160);
      const city = sanitizeText(body?.city, 80);
      const course = sanitizeText(body?.course, 140);
      const mode = sanitizeText(body?.mode, 80);
      const timing = sanitizeText(body?.timing, 80);

      const rawProof = (body?.paymentProof && typeof body.paymentProof === 'object'
        ? body.paymentProof
        : {}) as Record<string, unknown>;

      const paymentMethod = sanitizeText(rawProof?.method, 80);
      const paidAmountNum = Number(rawProof?.paidAmount);
      const paidAmount = Number.isFinite(paidAmountNum) && paidAmountNum >= 0 && paidAmountNum <= 1_000_000 ? Math.round(paidAmountNum) : 0;
      const transactionId = sanitizeText(rawProof?.transactionId, 120);
      const senderAccount = sanitizeText(rawProof?.senderAccount, 120);
      const paymentDate = sanitizeText(rawProof?.paymentDate, 40);
      const slipFileName = sanitizeText(rawProof?.slipFileName, 120);
      const parsedSlip = parseSafeImageSlip(rawProof?.slipImageDataUrl);

      if (!fullName || !course || !studentId) {
        res.status(400).json({ ok: false, error: 'Missing required student admission fields.' });
        return;
      }

      const adminEmail =
        sanitizeText(process.env.ADMIN_NOTIFICATION_EMAIL, 160) || 'skillaitechinstitute@gmail.com';
      const smtpHost = sanitizeText(process.env.SMTP_HOST, 120) || 'smtp.gmail.com';
      const smtpPort = Number(process.env.SMTP_PORT) || 465;
      const smtpUser = sanitizeText(process.env.SMTP_USER, 160);
      const smtpPass = sanitizeText(process.env.SMTP_PASS, 200);

      let studentEmailSent = false;
      let adminEmailSent = false;
      let whatsappSent = false;

      if (eventType === 'approved' && whatsapp) {
        const waApprovalText =
          `🎉 *Student Portal Access Approved — ${studentId}*\n\n` +
          `Assalam o Alaikum *${fullName}*,\n` +
          `Mubarak ho! Aap ki fee payment verify ho gayi hai aur aap ka *SkillAI Student Portal (LMS)* login active kar diya gaya hai.\n\n` +
          `• *Student ID:* ${studentId}\n` +
          `• *Course:* ${course}\n` +
          `• *Timing:* ${timing}\n\n` +
          `Ab aap SkillAI website ke Student Portal mein apni Student ID (*${studentId}*) ya email aur password se login kar sakte hain.\n` +
          `Support: 0301-4870303`;
        const waRes = await sendWhatsAppTextMessage(whatsapp, waApprovalText).catch(() => ({ sent: false }));
        whatsappSent = Boolean(waRes.sent);
      }

      if (smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });

        const safeName = escapeHtml(fullName);
        const safeFather = escapeHtml(fatherName || '—');
        const safeStudentId = escapeHtml(studentId);
        const safeCourse = escapeHtml(course);
        const safeWhatsapp = escapeHtml(whatsapp || '—');
        const safeStudentEmail = escapeHtml(studentEmail || 'Not provided');
        const safeCity = escapeHtml(city || '—');
        const safeMode = escapeHtml(mode || '—');
        const safeTiming = escapeHtml(timing || '—');
        const safeMethod = escapeHtml(paymentMethod || '—');
        const safeTid = escapeHtml(transactionId || '—');
        const safeSender = escapeHtml(senderAccount || '—');
        const safeDate = escapeHtml(paymentDate || 'Today');

        if (eventType === 'approved') {
          if (studentEmail && isValidEmailAddress(studentEmail)) {
            await transporter.sendMail({
              from: `"SkillAI Tech Institute" <${smtpUser}>`,
              to: studentEmail,
              subject: `Student Portal Access Approved — ${studentId} (${course})`,
              text:
                `Assalam o Alaikum ${fullName},\n\n` +
                `Mubarak ho! Aap ki fee payment verify ho gayi hai aur aap ka SkillAI Student Portal (LMS) login approve kar diya gaya hai.\n` +
                `Student ID: ${studentId}\nCourse: ${course}\nBatch Timing: ${timing}\n\n` +
                `Ab aap SkillAI website ke Student Portal mein apni Student ID (${studentId}) ya email aur password se login kar sakte hain.\n\n` +
                `SkillAI Tech Institute, Y/272 Housing Colony, Nankana Sahib\nWhatsApp: 0301-4870303`,
              html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#071328;color:#e2e8f0;border-radius:12px;">
                  <h2 style="color:#22d3ee;margin-top:0;">Student Portal Access Approved</h2>
                  <p>Assalam o Alaikum <strong>${safeName}</strong>,</p>
                  <p>Aap ki fee payment verify ho chuki hai aur aap ko <strong>SkillAI Student Portal (LMS)</strong> mein login access de di gayi hai.</p>
                  <div style="background:#030914;padding:14px;border-radius:8px;border:1px solid #1e293b;margin:16px 0;">
                    <p style="margin:4px 0;"><strong>Student ID:</strong> ${safeStudentId}</p>
                    <p style="margin:4px 0;"><strong>Course:</strong> ${safeCourse}</p>
                    <p style="margin:4px 0;"><strong>Mode &amp; Timing:</strong> ${safeMode} · ${safeTiming}</p>
                  </div>
                  <p style="font-size:13px;color:#94a3b8;">SkillAI Tech Institute Nankana · WhatsApp: 0301-4870303</p>
                </div>
              `
            });
            studentEmailSent = true;
          }
        } else {
          if (studentEmail && isValidEmailAddress(studentEmail)) {
            await transporter.sendMail({
              from: `"SkillAI Tech Institute" <${smtpUser}>`,
              to: studentEmail,
              subject: `Admission & Fee Proof Received — Student ID: ${studentId}`,
              text:
                `Assalam o Alaikum ${fullName},\n\n` +
                `Aap ki admission application aur fee payment proof SkillAI Tech Institute ko receive ho gaya hai.\n` +
                `Admin aap ki payment slip verify kar raha hai — aap ko jald hi Student Panel (LMS) mein access mil jayegi.\n\n` +
                `Student ID: ${studentId}\n` +
                `Course: ${course}\n` +
                `Paid Amount: PKR ${paidAmount.toLocaleString()}\n` +
                `Payment ID / TID: ${transactionId}\n` +
                `Method: ${paymentMethod}\n\n` +
                `Kisi bhi madad ke liye WhatsApp karein: 0301-4870303\nSkillAI Tech Institute, Nankana Sahib`,
              html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#071328;color:#e2e8f0;border-radius:12px;">
                  <h2 style="color:#fbbf24;margin-top:0;">Admission &amp; Fee Proof Received</h2>
                  <p>Assalam o Alaikum <strong>${safeName}</strong>,</p>
                  <p>Aap ki admission application aur fee payment proof receive ho chuki hai. Verification mukammal hote hi <strong>aap ko jald hi Student Panel (LMS) mein access mil jayegi</strong>.</p>
                  <div style="background:#030914;padding:14px;border-radius:8px;border:1px solid #1e293b;margin:16px 0;">
                    <p style="margin:4px 0;"><strong>Student ID:</strong> ${safeStudentId}</p>
                    <p style="margin:4px 0;"><strong>Course:</strong> ${safeCourse}</p>
                    <p style="margin:4px 0;"><strong>Paid Amount:</strong> PKR ${paidAmount.toLocaleString()}</p>
                    <p style="margin:4px 0;"><strong>Payment ID / TID:</strong> ${safeTid}</p>
                    <p style="margin:4px 0;"><strong>Payment Method:</strong> ${safeMethod}</p>
                    <p style="margin:4px 0;"><strong>Batch Timing:</strong> ${safeTiming}</p>
                  </div>
                  <p style="font-size:13px;color:#94a3b8;">WhatsApp Support: 0301-4870303 · SkillAI Tech Institute Nankana</p>
                </div>
              `
            });
            studentEmailSent = true;
          }

          const attachments = parsedSlip
            ? [
                {
                  filename: slipFileName || `fee-slip-${studentId}.${parsedSlip.ext}`,
                  content: Buffer.from(parsedSlip.base64, 'base64'),
                  contentType: parsedSlip.mime
                }
              ]
            : [];

          await transporter.sendMail({
            from: `"SkillAI Admissions Portal" <${smtpUser}>`,
            to: adminEmail,
            replyTo: studentEmail && isValidEmailAddress(studentEmail) ? studentEmail : undefined,
            subject: `New Admission & Fee Proof — Follow Up (${fullName} · ${course})`,
            text:
              `New Admission Submitted — Please follow up and verify fee payment proof in Admin Dashboard.\n\n` +
              `Student ID: ${studentId}\n` +
              `Name: ${fullName}\n` +
              `Father's Name: ${fatherName}\n` +
              `WhatsApp: ${whatsapp}\n` +
              `Email: ${studentEmail || 'Not provided'}\n` +
              `City: ${city}\n` +
              `Course: ${course}\n` +
              `Mode: ${mode} | Timing: ${timing}\n\n` +
              `--- Fee Payment Proof ---\n` +
              `Method: ${paymentMethod}\n` +
              `Paid Amount: PKR ${paidAmount.toLocaleString()}\n` +
              `Payment / Transaction ID: ${transactionId}\n` +
              `Sender Account: ${senderAccount || 'N/A'}\n` +
              `Payment Date: ${paymentDate}\n` +
              `Slip Attached: ${parsedSlip ? 'Yes' : 'No'}\n\n` +
              `Action Required: Verify slip in SkillAI Admin Dashboard (#admin) and approve Student Panel login.`,
            html: `
              <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:20px;background:#071328;color:#e2e8f0;border-radius:12px;">
                <h2 style="color:#22d3ee;margin-top:0;">New Admission Follow-Up Alert</h2>
                <p>A new student submitted an online admission form with fee payment proof. Please follow up and verify their payment slip in the Admin Dashboard.</p>
                <div style="background:#030914;padding:14px;border-radius:8px;border:1px solid #1e293b;margin:14px 0;">
                  <p style="margin:4px 0;"><strong>Student ID:</strong> ${safeStudentId}</p>
                  <p style="margin:4px 0;"><strong>Student Name:</strong> ${safeName}</p>
                  <p style="margin:4px 0;"><strong>Father's Name:</strong> ${safeFather}</p>
                  <p style="margin:4px 0;"><strong>WhatsApp:</strong> ${safeWhatsapp}</p>
                  <p style="margin:4px 0;"><strong>Email:</strong> ${safeStudentEmail}</p>
                  <p style="margin:4px 0;"><strong>City:</strong> ${safeCity}</p>
                  <p style="margin:4px 0;"><strong>Course:</strong> ${safeCourse}</p>
                  <p style="margin:4px 0;"><strong>Mode &amp; Timing:</strong> ${safeMode} · ${safeTiming}</p>
                </div>
                <div style="background:#0b1933;padding:14px;border-radius:8px;border:1px solid #fbbf24;margin:14px 0;">
                  <h3 style="color:#fbbf24;margin:0 0 8px 0;font-size:15px;">Submitted Fee Payment Proof</h3>
                  <p style="margin:4px 0;"><strong>Method:</strong> ${safeMethod}</p>
                  <p style="margin:4px 0;"><strong>Paid Amount:</strong> PKR ${paidAmount.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Transaction / Payment ID:</strong> ${safeTid}</p>
                  <p style="margin:4px 0;"><strong>Sender Account / Phone:</strong> ${safeSender}</p>
                  <p style="margin:4px 0;"><strong>Payment Date:</strong> ${safeDate}</p>
                </div>
              </div>
            `,
            attachments
          });
          adminEmailSent = true;
        }
      }

      // Sync verified/rejected status back to Google Sheets if Apps Script is configured
      const appsScriptUrl = getValidatedAppsScriptUrl();
      if (eventType === 'approved' && appsScriptUrl) {
        const scriptSecret = sanitizeText(process.env.GOOGLE_APPS_SCRIPT_SECRET, 200);
        try {
          await fetch(appsScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify({
              action: 'update_verification',
              secret: scriptSecret,
              studentId,
              paymentStatus: 'Verified',
              paidAmount
            })
          });
        } catch {
          // Non-fatal background sync
        }
      }

      res.json({
        ok: true,
        delivered: studentEmailSent || adminEmailSent || whatsappSent,
        studentEmailSent,
        adminEmailSent,
        whatsappSent,
        adminTarget: adminEmail,
        reason: !smtpUser || !smtpPass ? 'smtp_not_configured' : undefined
      });
    } catch (err) {
      console.error('Admission notification error:', err);
      res.json({
        ok: true,
        delivered: false,
        studentEmailSent: false,
        adminEmailSent: false,
        whatsappSent: false,
        reason: 'notification_send_failed'
      });
    }
  });

  app.get('/api/admissions/backend-status', async (req: Request, res: Response) => {
    const appsScriptUrl = getValidatedAppsScriptUrl();
    const scriptSecret = sanitizeText(process.env.GOOGLE_APPS_SCRIPT_SECRET, 200);
    const smtpUser = sanitizeText(process.env.SMTP_USER, 160);
    const smtpPass = sanitizeText(process.env.SMTP_PASS, 200);
    const driveFolderId = extractDriveFolderId(process.env.GOOGLE_DRIVE_RECEIPTS_FOLDER_ID);

    const whatsappState = getWhatsAppStatus();

    const baseStatus = {
      ok: true,
      appsScriptConfigured: Boolean(appsScriptUrl),
      secretConfigured: Boolean(scriptSecret),
      driveFolderConfigured: Boolean(driveFolderId),
      smtpConfigured: Boolean(smtpUser && smtpPass),
      whatsappConnected: whatsappState.status === 'connected',
      whatsappStatus: whatsappState.status,
      sheetName: 'SkillAI Student Database'
    };

    if (req.query.verify !== '1' || !appsScriptUrl) {
      res.json(baseStatus);
      return;
    }

    try {
      const verifyResp = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'update_verification',
          secret: scriptSecret,
          studentId: '__VERIFY_CONNECTION__',
          paymentStatus: 'Pending Verification'
        })
      });
      const verifyText = await verifyResp.text();
      let verifyJson: Record<string, unknown> = {};
      try {
        verifyJson = JSON.parse(verifyText) as Record<string, unknown>;
      } catch {
        res.json({
          ...baseStatus,
          appsScriptReachable: false,
          secretAccepted: false,
          verifyCode: 'INVALID_JSON_RESPONSE'
        });
        return;
      }

      const code = sanitizeText(verifyJson.code, 60);
      const errorMsg = sanitizeText(verifyJson.error, 200);
      const secretAccepted = code !== 'UNAUTHORIZED';

      res.json({
        ...baseStatus,
        appsScriptReachable: verifyResp.ok,
        secretAccepted,
        verifyCode: code || (secretAccepted ? 'AUTHORIZED' : 'UNAUTHORIZED'),
        verifyMessage: errorMsg || 'OK'
      });
    } catch {
      res.json({
        ...baseStatus,
        appsScriptReachable: false,
        secretAccepted: false,
        verifyCode: 'NETWORK_ERROR'
      });
    }
  });

  app.post('/api/analytics/event', (req: Request, res: Response) => {
    const rate = checkIpRateLimit(req, 'analytics', 60, 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({ ok: false });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const event = sanitizeText(body.event, 64).replace(/[^a-zA-Z0-9_:-]/g, '');
    const eventPath = sanitizeText(body.path, 160) || '/';
    if (!event) {
      res.status(400).json({ ok: false });
      return;
    }

    analyticsCounters.totalEvents += 1;
    if (event === 'page_view') analyticsCounters.pageViews += 1;
    if (event === 'page_view' && eventPath.includes('december-special')) {
      analyticsCounters.decemberSpecialViews += 1;
    }
    if (event === 'course_viewed') analyticsCounters.courseViews += 1;
    if (event === 'admission_started') analyticsCounters.admissionStarts += 1;
    if (event === 'admission_submitted') analyticsCounters.admissionSubmits += 1;

    analyticsCounters.recentEvents.unshift({ event, path: eventPath, timestamp: Date.now() });
    if (analyticsCounters.recentEvents.length > 50) {
      analyticsCounters.recentEvents.length = 50;
    }

    res.json({ ok: true });
  });

  app.get('/api/analytics/summary', (_req: Request, res: Response) => {
    res.json({ ok: true, ...analyticsCounters });
  });

  // Admin server session + Baileys WhatsApp QR pairing endpoints
  app.post('/api/admin/session', (req: Request, res: Response) => {
    const rate = checkIpRateLimit(req, 'admin_session', 12, 5 * 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({ ok: false, error: `Too many admin sign-in attempts. Wait ${rate.retryAfterSec}s.` });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const email = sanitizeText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!ALLOWED_ADMIN_EMAILS.includes(email) || !password) {
      res.status(401).json({ ok: false, error: 'Unauthorized admin credentials.' });
      return;
    }

    const inputSha256 = crypto.createHash('sha256').update(password).digest('hex');
    const envPassword = sanitizeText(process.env.ADMIN_PANEL_PASSWORD, 200);
    const matchesEnv = envPassword ? safeEqualHex(password, envPassword) : false;
    const matchesDefault = safeEqualHex(inputSha256, DEFAULT_ADMIN_SHA256);
    const matchesRuntime = runtimeAdminPasswordSha256
      ? safeEqualHex(inputSha256, runtimeAdminPasswordSha256)
      : false;

    if (!matchesEnv && !matchesDefault && !matchesRuntime) {
      res.status(401).json({ ok: false, error: 'Invalid admin password.' });
      return;
    }

    const token = signAdminSessionToken(email);
    res.cookie('skillai_admin_sess', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: IS_PRODUCTION,
      path: '/api',
      maxAge: 8 * 60 * 60 * 1000
    });
    res.json({ ok: true, token });
  });

  app.post('/api/admin/session/update', (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (newPassword.length >= 8) {
      runtimeAdminPasswordSha256 = crypto.createHash('sha256').update(newPassword).digest('hex');
    }
    res.json({ ok: true });
  });

  app.get('/api/whatsapp/status', (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    res.json({ ok: true, ...getWhatsAppStatus() });
  });

  app.post('/api/whatsapp/connect', async (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const currentStatus = getWhatsAppStatus();
    const shouldStartFresh = Boolean(body.fresh) || currentStatus.status === 'qr_ready' || !currentStatus.hasSavedSession;
    await connectWhatsApp({ fresh: shouldStartFresh && currentStatus.status !== 'connected' });
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      const current = getWhatsAppStatus();
      if (current.status === 'qr_ready' || current.status === 'connected' || current.lastError) {
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    res.json({ ok: true, ...getWhatsAppStatus() });
  });

  app.post('/api/whatsapp/pairing-code', async (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    const rate = checkIpRateLimit(req, 'wa_pairing_code', 8, 5 * 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({ ok: false, error: `Please wait ${rate.retryAfterSec}s before requesting another pairing code.` });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const phone = sanitizeText(body.phone, 30);
    try {
      const nextState = await requestWhatsAppPairingCode(phone);
      res.json({ ok: true, ...nextState });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Could not generate WhatsApp pairing code.'
      });
    }
  });

  app.post('/api/whatsapp/disconnect', async (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    const nextState = await disconnectWhatsApp();
    res.json({ ok: true, ...nextState });
  });

  app.post('/api/whatsapp/test', async (req: Request, res: Response) => {
    const admin = requireAdminSession(req, res);
    if (!admin) return;
    const rate = checkIpRateLimit(req, 'wa_test', 6, 5 * 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({ ok: false, error: `Please wait ${rate.retryAfterSec}s before sending another test slip.` });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const toPhone = sanitizeText(body.toPhone, 30);
    if (!toPhone || toPhone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ ok: false, error: 'Please enter a valid 10–15 digit WhatsApp number (e.g. 0301-4870303).' });
      return;
    }

    const origin = resolvePublicOrigin(req);
    const sampleData: OfficialFeeSlipData = {
      studentId: 'STU-TEST',
      receiptNumber: 'RCP-TEST-001',
      issuedAt: new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: '2-digit' }),
      fullName: 'Test Student (SkillAI)',
      fatherName: 'Verification Check',
      whatsapp: toPhone,
      email: admin.email,
      city: 'Nankana Sahib',
      course: 'Agentic AI & Automation',
      duration: '6 Months',
      mode: 'Physical Campus (Nankana)',
      timing: 'Evening (5:00 PM – 7:00 PM)',
      monthlyFee: 10000,
      totalFee: 60000,
      paidAmount: 10000,
      remainingFee: 50000,
      paymentMethod: 'JazzCash',
      paymentStatus: 'Pending Verification',
      transactionId: 'TID-TEST-2026',
      senderAccount: toPhone,
      paymentDate: new Date().toISOString().split('T')[0],
      portalUrl: `${origin}/#portal`,
      portalPassword: 'TestLogin@2026',
      receiptSource: 'google_drive'
    };

    try {
      const slipPng = await generateOfficialFeeSlipPng(sampleData);
      const result = await sendWhatsAppFeeSlip({
        toPhone,
        slipPngBuffer: slipPng,
        caption: buildWhatsAppSlipCaption(sampleData),
        studentId: sampleData.studentId
      });
      res.json({ ok: result.sent, ...result });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Test WhatsApp slip generation failed.'
      });
    }
  });

  app.post('/api/admissions/submit', async (req: Request, res: Response) => {
    const rate = checkIpRateLimit(req, 'admission_submit', 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: `Too many admission attempts. Please wait ${rate.retryAfterSec} seconds and try again.`
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    // Anti-spam: honeypot + automated sub-1s submit detection
    const honeypot = sanitizeText(body.companyWebsite ?? body.hpField, 100);
    if (honeypot) {
      res.status(400).json({
        ok: false,
        code: 'SPAM_DETECTED',
        error: 'Automated spam submission rejected.'
      });
      return;
    }

    const formOpenedAt = Number(body.formOpenedAt);
    if (Number.isFinite(formOpenedAt) && formOpenedAt > 0 && Date.now() - formOpenedAt < 1000) {
      res.status(400).json({
        ok: false,
        code: 'SPAM_TOO_FAST',
        error: 'Submission was too fast. Please review your details and submit again.'
      });
      return;
    }

    const fullName = sanitizeText(body.fullName, 120);
    const fatherName = sanitizeText(body.fatherName, 120);
    const whatsapp = sanitizeText(body.whatsappNumber, 40);
    const phoneDigits = whatsapp.replace(/\D/g, '');
    const studentEmail = sanitizeText(body.email, 160).toLowerCase();
    const city = sanitizeText(body.city, 80);
    const education = sanitizeText(body.education, 100);
    const course = sanitizeText(body.course, 150);
    const duration = sanitizeText(body.duration, 80);
    const rawMonthlyFee = Number(body.monthlyFee ?? 0);
    const monthlyFee =
      Number.isFinite(rawMonthlyFee) && rawMonthlyFee > 0 && rawMonthlyFee <= 1_000_000
        ? Math.round(rawMonthlyFee)
        : 0;
    const mode = sanitizeText(body.mode, 100);
    const timing = sanitizeText(body.timing, 100);
    const referralSource = sanitizeText(body.referralSource, 120);
    const rawPortalUrl = sanitizeText(body.portalUrl, 300);
    const portalUrl =
      sanitizeText(process.env.PUBLIC_PORTAL_URL, 300) ||
      (rawPortalUrl && /^https?:\/\//i.test(rawPortalUrl) ? rawPortalUrl : `${resolvePublicOrigin(req)}/#portal`);
    // Transient in-memory student portal password for the student's welcome slip ONLY (never persisted or sent to Admin/Sheets)
    const portalPassword =
      typeof body.portalPassword === 'string'
        ? body.portalPassword.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 80)
        : '';

    const rawProof = (body.paymentProof && typeof body.paymentProof === 'object'
      ? body.paymentProof
      : {}) as Record<string, unknown>;

    const paymentMethod = sanitizeText(rawProof.method, 80);
    const rawTotalFee = Number(rawProof.totalFee ?? body.totalFee ?? 0);
    const totalFee = Number.isFinite(rawTotalFee) && rawTotalFee >= 0 && rawTotalFee <= 1_000_000 ? Math.round(rawTotalFee) : 0;
    const rawPaidAmount = Number(rawProof.paidAmount);
    const paidAmount = Number.isFinite(rawPaidAmount) && rawPaidAmount > 0 && rawPaidAmount <= 1_000_000 ? Math.round(rawPaidAmount) : 0;
    const remainingFee = Math.max(0, totalFee - paidAmount);
    const paymentStatus = 'Pending Verification';
    const transactionId = sanitizeText(rawProof.transactionId, 120);
    const senderAccount = sanitizeText(rawProof.senderAccount, 120);
    const paymentDate = sanitizeText(rawProof.paymentDate, 40) || new Date().toISOString().split('T')[0];
    const notes = sanitizeText(rawProof.notes, 300);
    const rawFileName = sanitizeText(rawProof.slipFileName, 120);
    const parsedReceipt = parseSafeReceiptFile(rawProof.slipImageDataUrl);
    const clientMaxStuNum = Math.max(0, Math.min(999999, Math.round(Number(body.clientMaxStudentNumber) || 0)));

    if (!fullName || !fatherName || phoneDigits.length < 7 || !isValidEmailAddress(studentEmail) || !city || !course) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please fill in all required student admission details with a valid email and WhatsApp number.'
      });
      return;
    }

    if (!paymentMethod || paidAmount <= 0 || transactionId.length < 3 || !parsedReceipt) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PAYMENT_PROOF',
        error: 'Please provide a valid Paid Amount, Transaction ID (min 3 characters), and a JPG, PNG, or PDF payment receipt.'
      });
      return;
    }

    const lockKeys = [
      `tid:${transactionId.toLowerCase()}`,
      `course:${studentEmail}:${course.toLowerCase()}`,
      `phone:${phoneDigits}:${course.toLowerCase()}`
    ];

    if (lockKeys.some((k) => inFlightAdmissionKeys.has(k))) {
      res.status(409).json({
        ok: false,
        duplicate: true,
        code: 'SUBMISSION_IN_PROGRESS',
        error: 'Your admission submission is already being processed. Please wait a moment.'
      });
      return;
    }

    for (const k of lockKeys) inFlightAdmissionKeys.add(k);

    try {
      const appsScriptUrl = getValidatedAppsScriptUrl();
      const scriptSecret = sanitizeText(process.env.GOOGLE_APPS_SCRIPT_SECRET, 200);
      const driveFolderId = extractDriveFolderId(process.env.GOOGLE_DRIVE_RECEIPTS_FOLDER_ID);

      let generatedStudentId = '';
      let driveReceiptUrl = '';
      let driveFileId = '';
      let receiptFolderPath = '';
      let sheetsSynced = false;
      let syncReason = '';

      if (appsScriptUrl) {
        const scriptPayload = {
          action: 'submit_admission',
          secret: scriptSecret,
          driveFolderId,
          fullName,
          fatherName,
          whatsapp,
          email: studentEmail,
          city,
          education,
          course,
          mode,
          timing,
          referralSource,
          totalFee,
          paidAmount,
          remainingFee,
          paymentMethod,
          paymentStatus,
          transactionId,
          senderAccount,
          paymentDate,
          notes,
          receipt: {
            fileName: rawFileName || `fee-receipt.${parsedReceipt.ext}`,
            mimeType: parsedReceipt.mime,
            base64Data: parsedReceipt.base64
          }
        };

        let scriptResponse: globalThis.Response;
        try {
          scriptResponse = await fetch(appsScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify(scriptPayload)
          });
        } catch (fetchErr) {
          console.error('Google Apps Script network error:', fetchErr);
          res.status(502).json({
            ok: false,
            code: 'APPS_SCRIPT_UNREACHABLE',
            error: 'Could not reach the Google Sheets & Drive backend. Please check your internet connection or try again.'
          });
          return;
        }

        const rawScriptText = await scriptResponse.text();
        let scriptJson: Record<string, unknown> = {};
        try {
          scriptJson = JSON.parse(rawScriptText) as Record<string, unknown>;
        } catch {
          console.error('Invalid Google Apps Script JSON response:', rawScriptText.slice(0, 300));
          res.status(502).json({
            ok: false,
            code: 'APPS_SCRIPT_INVALID_RESPONSE',
            error: 'Google Sheets backend returned an unexpected response. Verify Apps Script Web App deployment permissions ("Anyone").'
          });
          return;
        }

        if (!scriptResponse.ok || scriptJson.ok !== true) {
          const isDuplicate = Boolean(scriptJson.duplicate);
          const statusCode = isDuplicate ? 409 : scriptJson.code === 'UNAUTHORIZED' ? 401 : 400;
          res.status(statusCode).json({
            ok: false,
            duplicate: isDuplicate,
            code: sanitizeText(scriptJson.code, 60) || 'APPS_SCRIPT_REJECTED',
            existingStudentId: sanitizeText(scriptJson.existingStudentId, 50),
            error: sanitizeText(scriptJson.error, 300) || 'Admission could not be recorded in Google Sheets.'
          });
          return;
        }

        generatedStudentId = sanitizeText(scriptJson.studentId, 40) || allocateSequentialStudentId(clientMaxStuNum);
        driveReceiptUrl = sanitizeDriveReceiptUrl(scriptJson.driveReceiptUrl);
        driveFileId = sanitizeText(scriptJson.driveFileId, 160).replace(/[^a-zA-Z0-9_-]/g, '');
        receiptFolderPath = sanitizeText(scriptJson.receiptFolderPath, 160);
        sheetsSynced = true;
      } else {
        // Server-side duplicate check while Google Apps Script webhook is not yet configured
        const dup = localAdmissionLedger.find(
          (entry) =>
            entry.tidLower === transactionId.toLowerCase() ||
            ((entry.email === studentEmail || (phoneDigits.length >= 7 && entry.phoneDigits === phoneDigits)) &&
              entry.courseLower === course.toLowerCase())
        );

        if (dup) {
          res.status(409).json({
            ok: false,
            duplicate: true,
            code: dup.tidLower === transactionId.toLowerCase() ? 'DUPLICATE_TRANSACTION' : 'DUPLICATE_ADMISSION',
            existingStudentId: dup.studentId,
            error:
              dup.tidLower === transactionId.toLowerCase()
                ? `Duplicate submission blocked: Transaction ID "${transactionId}" was already submitted (${dup.studentId}).`
                : `Duplicate submission blocked: Admission already exists for "${course}" (${dup.studentId}).`
          });
          return;
        }

        generatedStudentId = allocateSequentialStudentId(clientMaxStuNum);
        localAdmissionLedger.push({
          studentId: generatedStudentId,
          email: studentEmail,
          phoneDigits,
          courseLower: course.toLowerCase(),
          tidLower: transactionId.toLowerCase()
        });
        syncReason = 'apps_script_not_configured';
      }

      // 1. Fetch the student's uploaded receipt back from Google Drive (safe fallback to verified upload buffer)
      const fetchedReceipt = await fetchReceiptFromGoogleDrive({
        driveFileId,
        appsScriptUrl,
        scriptSecret,
        fallbackBase64: parsedReceipt.base64,
        fallbackMime: parsedReceipt.mime,
        fallbackFileName: rawFileName || `fee-receipt-${generatedStudentId}.${parsedReceipt.ext}`
      });

      // 2. Build Official Branded Fee Paid Slip PNG + Welcome Message + Portal Login Credentials
      const tidSuffix = transactionId.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '001';
      const slipData: OfficialFeeSlipData = {
        studentId: generatedStudentId,
        receiptNumber: `RCP-${generatedStudentId}-${tidSuffix}`,
        issuedAt: new Date().toLocaleDateString('en-PK', {
          year: 'numeric',
          month: 'short',
          day: '2-digit'
        }),
        fullName,
        fatherName,
        whatsapp,
        email: studentEmail,
        city,
        course,
        duration: duration || 'Standard Track',
        mode,
        timing,
        monthlyFee: monthlyFee > 0 ? monthlyFee : undefined,
        totalFee,
        paidAmount,
        remainingFee,
        paymentMethod,
        paymentStatus,
        transactionId,
        senderAccount: senderAccount || undefined,
        paymentDate,
        portalUrl,
        portalPassword: portalPassword || undefined,
        driveReceiptUrl: driveReceiptUrl || undefined,
        receiptSource: fetchedReceipt.source
      };

      let slipPngBuffer: Buffer | null = null;
      try {
        slipPngBuffer = await generateOfficialFeeSlipPng(slipData);
      } catch (slipErr) {
        console.error('Official Fee Slip PNG generation failed:', slipErr);
      }

      // 3. Dispatch automatically to Student's WhatsApp (Baileys) AND Student's Gmail (Nodemailer) + Admin Alert
      const adminEmail =
        sanitizeText(process.env.ADMIN_NOTIFICATION_EMAIL, 160) || 'skillaitechinstitute@gmail.com';
      const smtpHost = sanitizeText(process.env.SMTP_HOST, 120) || 'smtp.gmail.com';
      const smtpPort = Number(process.env.SMTP_PORT) || 465;
      const smtpUser = sanitizeText(process.env.SMTP_USER, 160);
      const smtpPass = sanitizeText(process.env.SMTP_PASS, 200);

      let studentEmailSent = false;
      let adminEmailSent = false;
      let emailErrorReason = '';

      let whatsappSent = false;
      let whatsappReason = '';
      let whatsappError = '';

      const whatsappTask = async () => {
        if (!slipPngBuffer) {
          whatsappReason = 'slip_generation_failed';
          return;
        }
        const waRes = await sendWhatsAppFeeSlip({
          toPhone: whatsapp,
          slipPngBuffer,
          caption: buildWhatsAppSlipCaption(slipData),
          receiptBuffer: fetchedReceipt.buffer,
          receiptMime: fetchedReceipt.mimeType,
          receiptFileName: fetchedReceipt.fileName,
          studentId: generatedStudentId
        });
        whatsappSent = waRes.sent;
        whatsappReason = waRes.reason || (waRes.sent ? 'sent' : 'whatsapp_failed');
        whatsappError = waRes.error || '';
      };

      const emailTask = async () => {
        if (!smtpUser || !smtpPass) {
          emailErrorReason = 'smtp_not_configured';
          return;
        }
        try {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass }
          });

          const studentAttachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];
          if (slipPngBuffer) {
            studentAttachments.push({
              filename: `SkillAI-Official-Fee-Slip-${generatedStudentId}.png`,
              content: slipPngBuffer,
              contentType: 'image/png'
            });
          }
          studentAttachments.push({
            filename: fetchedReceipt.fileName,
            content: fetchedReceipt.buffer,
            contentType: fetchedReceipt.mimeType
          });

          await transporter.sendMail({
            from: `"SkillAI Tech Institute" <${smtpUser}>`,
            to: studentEmail,
            subject: `Welcome & Official Fee Paid Slip — ${generatedStudentId} (${course})`,
            text: buildStudentWelcomePlainText(slipData),
            html: buildStudentWelcomeEmailHtml(slipData, {
              hasSlipAttachment: Boolean(slipPngBuffer),
              hasReceiptAttachment: true
            }),
            attachments: studentAttachments
          });
          studentEmailSent = true;

          const safeName = escapeHtml(fullName);
          const safeFather = escapeHtml(fatherName);
          const safeStudentId = escapeHtml(generatedStudentId);
          const safeCourse = escapeHtml(course);
          const safeWhatsapp = escapeHtml(whatsapp);
          const safeStudentEmail = escapeHtml(studentEmail);
          const safeCity = escapeHtml(city);
          const safeMode = escapeHtml(mode);
          const safeTiming = escapeHtml(timing);
          const safeMethod = escapeHtml(paymentMethod);
          const safeTid = escapeHtml(transactionId);
          const safeSender = escapeHtml(senderAccount || '—');
          const safeDate = escapeHtml(paymentDate);
          const safeDriveUrl = driveReceiptUrl ? escapeHtml(driveReceiptUrl) : '';

          // Admin alert email (NEVER includes plaintext portalPassword)
          await transporter.sendMail({
            from: `"SkillAI Admissions Portal" <${smtpUser}>`,
            to: adminEmail,
            replyTo: studentEmail,
            subject: `New Admission (${generatedStudentId}) — ${fullName} · ${course}`,
            text:
              `New Admission Submitted — Pending Verification.\n\n` +
              `Student ID: ${generatedStudentId}\n` +
              `Name: ${fullName}\n` +
              `Father's Name: ${fatherName}\n` +
              `WhatsApp: ${whatsapp}\n` +
              `Email: ${studentEmail}\n` +
              `City: ${city}\n` +
              `Course: ${course} (${duration || 'Standard'} · ${mode} · ${timing})\n` +
              `Total Fee: PKR ${totalFee.toLocaleString()}\n` +
              `Paid Amount: PKR ${paidAmount.toLocaleString()}\n` +
              `Remaining Fee: PKR ${remainingFee.toLocaleString()}\n` +
              `Method: ${paymentMethod}\n` +
              `Status: ${paymentStatus}\n` +
              `Transaction ID: ${transactionId}\n` +
              `Sender Account: ${senderAccount || 'N/A'}\n` +
              `Payment Date: ${paymentDate}\n` +
              `Receipt Source: ${fetchedReceipt.source}\n` +
              (driveReceiptUrl ? `Google Drive Receipt URL: ${driveReceiptUrl}\n` : ''),
            html: `
              <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:20px;background:#071328;color:#e2e8f0;border-radius:12px;">
                <h2 style="color:#22d3ee;margin-top:0;">New Admission Follow-Up Alert (${safeStudentId})</h2>
                <div style="background:#030914;padding:14px;border-radius:8px;border:1px solid #1e293b;margin:14px 0;">
                  <p style="margin:4px 0;"><strong>Student ID:</strong> ${safeStudentId}</p>
                  <p style="margin:4px 0;"><strong>Student Name:</strong> ${safeName}</p>
                  <p style="margin:4px 0;"><strong>Father's Name:</strong> ${safeFather}</p>
                  <p style="margin:4px 0;"><strong>WhatsApp:</strong> ${safeWhatsapp}</p>
                  <p style="margin:4px 0;"><strong>Email:</strong> ${safeStudentEmail}</p>
                  <p style="margin:4px 0;"><strong>City:</strong> ${safeCity}</p>
                  <p style="margin:4px 0;"><strong>Course:</strong> ${safeCourse}</p>
                  <p style="margin:4px 0;"><strong>Mode &amp; Timing:</strong> ${safeMode} · ${safeTiming}</p>
                </div>
                <div style="background:#0b1933;padding:14px;border-radius:8px;border:1px solid #fbbf24;margin:14px 0;">
                  <h3 style="color:#fbbf24;margin:0 0 8px 0;font-size:15px;">Payment Details (${paymentStatus})</h3>
                  <p style="margin:4px 0;"><strong>Total Fee:</strong> PKR ${totalFee.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Paid Amount:</strong> PKR ${paidAmount.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Remaining Fee:</strong> PKR ${remainingFee.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Method:</strong> ${safeMethod}</p>
                  <p style="margin:4px 0;"><strong>Transaction / TID:</strong> ${safeTid}</p>
                  <p style="margin:4px 0;"><strong>Sender Account:</strong> ${safeSender}</p>
                  <p style="margin:4px 0;"><strong>Payment Date:</strong> ${safeDate}</p>
                  ${safeDriveUrl ? `<p style="margin:8px 0 0 0;"><strong>Google Drive Receipt:</strong> <a href="${safeDriveUrl}" style="color:#22d3ee;">View Receipt in Google Drive</a></p>` : ''}
                </div>
              </div>
            `,
            attachments: studentAttachments
          });
          adminEmailSent = true;
        } catch (emailErr) {
          console.error('Admission submit SMTP error:', emailErr);
          emailErrorReason = 'smtp_send_failed';
        }
      };

      await Promise.allSettled([whatsappTask(), emailTask()]);

      res.json({
        ok: true,
        studentId: generatedStudentId,
        receiptNumber: slipData.receiptNumber,
        totalFee,
        paidAmount,
        remainingFee,
        paymentMethod,
        paymentStatus,
        driveReceiptUrl,
        receiptFolderPath,
        sheetsSynced,
        syncReason,
        receiptSource: fetchedReceipt.source,
        receiptFetchedFromDrive: fetchedReceipt.source === 'google_drive',
        slipGenerated: Boolean(slipPngBuffer),
        whatsappSent,
        whatsappReason,
        whatsappError,
        delivered: studentEmailSent || adminEmailSent || whatsappSent,
        studentEmailSent,
        adminEmailSent,
        emailErrorReason,
        adminTarget: adminEmail
      });
    } finally {
      for (const k of lockKeys) inFlightAdmissionKeys.delete(k);
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  function resolvePublicOrigin(req: Request): string {
    const rawForwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    const proto = rawForwardedProto === 'https' || rawForwardedProto === 'http' ? rawForwardedProto : req.protocol || 'http';
    const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    const safeHost = rawHost.replace(/[^a-zA-Z0-9.:-]/g, '');

    if (safeHost && !safeHost.startsWith('localhost') && !safeHost.startsWith('127.0.0.1') && !safeHost.startsWith('0.0.0.0')) {
      return `${proto}://${safeHost}`;
    }

    const envAppUrl = sanitizeText(process.env.APP_URL, 300);
    if (envAppUrl && /^https?:\/\//i.test(envAppUrl) && !envAppUrl.includes('MY_APP_URL')) {
      return envAppUrl.replace(/\/+$/, '');
    }

    return safeHost ? `${proto}://${safeHost}` : `http://localhost:${PORT}`;
  }

  function injectRouteSeoHtml(rawHtml: string, origin: string, pathname: string): { html: string; statusCode: number } {
    const cleanOrigin = origin.replace(/\/+$/, '');
    const knownPath = isKnownSeoPath(pathname);
    const route = matchSeoRoute(pathname);
    const canonicalUrl = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;
    const safeTitle = escapeHtml(route.title);
    const safeDesc = escapeHtml(route.description);
    const safeKeywords = escapeHtml(route.keywords);
    const safeRobots = escapeHtml(
      route.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    const safeCanonical = escapeHtml(canonicalUrl);
    const safeSocialImg = escapeHtml(`${cleanOrigin}/og-preview.jpg`);

    const graphJson = JSON.stringify(buildStructuredDataGraph(cleanOrigin, route.path)).replace(/<\/script/gi, '<\\/script');

    const dynamicHead = [
      `<link rel="canonical" href="${safeCanonical}" />`,
      `<meta property="og:url" content="${safeCanonical}" />`,
      `<script id="skillai-structured-data-graph" type="application/ld+json">${graphJson}</script>`
    ].join('\n    ');

    const noscriptHtml = `<noscript>
      <main style="max-width:960px;margin:0 auto;padding:24px;font-family:sans-serif;color:#e2e8f0;">
        <h1>${safeTitle}</h1>
        <p>${safeDesc}</p>
        <section>
          <h2>Featured Batch: December Special 2026 — AI Automation &amp; Agentic AI Engineering</h2>
          <p>30-Day Intensive Program (20 Classes, 4 Weeks, 5 Days/Week, 2 Hours Daily, 80% Practical). Fee: Rs. 10,000 PKR. Admission Deadline: 20 December 2026. Limited 15-20 Seats. Online + Physical (Nankana Sahib).</p>
          <p>Technologies: n8n, OpenAI, Claude, Gemini, APIs, Webhooks, Supabase, RAG, ElevenLabs, Vapi, WhatsApp Cloud API.</p>
          <p>Direct Course Link: <a href="${safeCanonical}">${safeCanonical}</a> | <a href="${escapeHtml(cleanOrigin + '/december-special')}">December Special 2026 Page</a></p>
        </section>
        <section>
          <h2>All AI, n8n &amp; Tech Courses</h2>
          <ul>
            <li><a href="${escapeHtml(cleanOrigin + '/december-special')}">AI Automation &amp; Agentic AI Engineering (December Special 2026) — Rs. 10,000</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/courses/agentic-ai-automation')}">Agentic AI &amp; Automation (n8n, LangGraph, CrewAI, MCP, RAG) — PKR 15,000/month</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/courses/ai-chatbot-voice-agent')}">AI Chatbot &amp; Voice Agent (Voiceflow, ElevenLabs, Bland AI) — PKR 10,000/month</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/courses/python-programming')}">Python Programming — PKR 9,000/month</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/courses/full-stack-web-development')}">Full Stack Web Development (MERN) — PKR 5,000/month</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/courses/ai-for-everyone')}">AI for Everyone &amp; Office Productivity — PKR 5,000/month</a></li>
            <li><a href="${escapeHtml(cleanOrigin + '/privacy-policy')}">Privacy Policy</a> | <a href="${escapeHtml(cleanOrigin + '/terms-and-conditions')}">Terms &amp; Conditions</a></li>
          </ul>
        </section>
        <section>
          <h2>Frequently Asked Questions</h2>
          ${AEO_FAQS.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('')}
        </section>
      </main>
    </noscript>`;

    const html = rawHtml
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
      .replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`)
      .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${safeRobots}" />`)
      .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
      .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`)
      .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${safeSocialImg}" />`)
      .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
      .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`)
      .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${safeSocialImg}" />`)
      .replace('<!-- SKILLAI_DYNAMIC_HEAD -->', dynamicHead)
      .replace('<!-- SKILLAI_NOSCRIPT_SEO -->', noscriptHtml);

    return { html, statusCode: knownPath ? 200 : 404 };
  }

  app.get('/robots.txt', (req: Request, res: Response) => {
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(resolvePublicOrigin(req)));
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    res.type('application/xml; charset=utf-8').send(buildSitemapXml(resolvePublicOrigin(req)));
  });

  app.get('/llms.txt', (req: Request, res: Response) => {
    res.type('text/plain; charset=utf-8').send(buildLlmsTxt(resolvePublicOrigin(req), false));
  });

  app.get('/llms-full.txt', (req: Request, res: Response) => {
    res.type('text/plain; charset=utf-8').send(buildLlmsTxt(resolvePublicOrigin(req), true));
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });

    app.get('*', async (req: Request, res: Response, next) => {
      const reqPath = req.path || '/';
      const acceptHeader = String(req.headers.accept || '');
      const isHtmlRoute =
        !reqPath.startsWith('/api/') &&
        !reqPath.startsWith('/@') &&
        !reqPath.startsWith('/src/') &&
        !reqPath.startsWith('/node_modules/') &&
        !path.extname(reqPath) &&
        (acceptHeader.includes('text/html') || acceptHeader === '*/*' || acceptHeader === '');

      if (!isHtmlRoute) {
        next();
        return;
      }

      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const { html, statusCode } = injectRouteSeoHtml(transformed, resolvePublicOrigin(req), reqPath);
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          index: false,
          maxAge: '7d',
          setHeaders: (res, filePath) => {
            if (filePath.includes(`${path.sep}assets${path.sep}`) && !filePath.includes('aistudio')) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            }
          }
        })
      );
      app.get('*', (req: Request, res: Response) => {
        const distIndex = path.join(distDir, 'index.html');
        const template = fs.readFileSync(distIndex, 'utf-8');
        const { html, statusCode } = injectRouteSeoHtml(template, resolvePublicOrigin(req), req.path || '/');
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillAI server running at http://0.0.0.0:${PORT}`);
    initWhatsAppIfPaired().catch(() => {});
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillAI server:', err);
  process.exit(1);
});
