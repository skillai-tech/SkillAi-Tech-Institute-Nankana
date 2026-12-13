import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import nodemailer from 'nodemailer';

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

async function startServer() {
  const app = express();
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

      if (!smtpUser || !smtpPass) {
        res.json({
          ok: true,
          delivered: false,
          studentEmailSent: false,
          adminEmailSent: false,
          adminTarget: adminEmail,
          reason: 'smtp_not_configured'
        });
        return;
      }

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

      let studentEmailSent = false;
      let adminEmailSent = false;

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
        // 1. Send confirmation email to Student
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

        // 2. Send New Admission Alert & Payment Slip to Admin (skillaitechinstitute@gmail.com)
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
        delivered: studentEmailSent || adminEmailSent,
        studentEmailSent,
        adminEmailSent,
        adminTarget: adminEmail
      });
    } catch (err) {
      console.error('Admission notification email error:', err);
      res.json({
        ok: true,
        delivered: false,
        studentEmailSent: false,
        adminEmailSent: false,
        reason: 'smtp_send_failed'
      });
    }
  });

  app.get('/api/admissions/backend-status', async (req: Request, res: Response) => {
    const appsScriptUrl = getValidatedAppsScriptUrl();
    const scriptSecret = sanitizeText(process.env.GOOGLE_APPS_SCRIPT_SECRET, 200);
    const smtpUser = sanitizeText(process.env.SMTP_USER, 160);
    const smtpPass = sanitizeText(process.env.SMTP_PASS, 200);
    const driveFolderId = extractDriveFolderId(process.env.GOOGLE_DRIVE_RECEIPTS_FOLDER_ID);

    const baseStatus = {
      ok: true,
      appsScriptConfigured: Boolean(appsScriptUrl),
      secretConfigured: Boolean(scriptSecret),
      driveFolderConfigured: Boolean(driveFolderId),
      smtpConfigured: Boolean(smtpUser && smtpPass),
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

  app.post('/api/admissions/submit', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    const fullName = sanitizeText(body.fullName, 120);
    const fatherName = sanitizeText(body.fatherName, 120);
    const whatsapp = sanitizeText(body.whatsappNumber, 40);
    const phoneDigits = whatsapp.replace(/\D/g, '');
    const studentEmail = sanitizeText(body.email, 160).toLowerCase();
    const city = sanitizeText(body.city, 80);
    const education = sanitizeText(body.education, 100);
    const course = sanitizeText(body.course, 150);
    const mode = sanitizeText(body.mode, 100);
    const timing = sanitizeText(body.timing, 100);
    const referralSource = sanitizeText(body.referralSource, 120);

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

      // Send confirmation email to Student & alert to Admin if SMTP is configured
      const adminEmail =
        sanitizeText(process.env.ADMIN_NOTIFICATION_EMAIL, 160) || 'skillaitechinstitute@gmail.com';
      const smtpHost = sanitizeText(process.env.SMTP_HOST, 120) || 'smtp.gmail.com';
      const smtpPort = Number(process.env.SMTP_PORT) || 465;
      const smtpUser = sanitizeText(process.env.SMTP_USER, 160);
      const smtpPass = sanitizeText(process.env.SMTP_PASS, 200);

      let studentEmailSent = false;
      let adminEmailSent = false;

      if (smtpUser && smtpPass) {
        try {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass }
          });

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

          await transporter.sendMail({
            from: `"SkillAI Tech Institute" <${smtpUser}>`,
            to: studentEmail,
            subject: `Admission & Fee Proof Received — Student ID: ${generatedStudentId}`,
            text:
              `Assalam o Alaikum ${fullName},\n\n` +
              `Aap ki admission application aur fee payment proof receive ho gaya hai.\n` +
              `Student ID: ${generatedStudentId}\n` +
              `Course: ${course}\n` +
              `Total Fee: PKR ${totalFee.toLocaleString()}\n` +
              `Paid Amount: PKR ${paidAmount.toLocaleString()}\n` +
              `Remaining Fee: PKR ${remainingFee.toLocaleString()}\n` +
              `Payment Method: ${paymentMethod}\n` +
              `Payment Status: ${paymentStatus}\n` +
              `Transaction ID: ${transactionId}\n\n` +
              `Admin verification ke baad aap ko jald hi Student Panel (LMS) mein access mil jayegi.\n` +
              `SkillAI Tech Institute, Nankana Sahib · WhatsApp: 0301-4870303`,
            html: `
              <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#071328;color:#e2e8f0;border-radius:12px;">
                <h2 style="color:#fbbf24;margin-top:0;">Admission &amp; Fee Proof Received</h2>
                <p>Assalam o Alaikum <strong>${safeName}</strong>,</p>
                <p>Aap ki admission application aur fee payment proof receive ho chuki hai. Verification mukammal hote hi <strong>aap ko jald hi Student Panel (LMS) mein access mil jayegi</strong>.</p>
                <div style="background:#030914;padding:14px;border-radius:8px;border:1px solid #1e293b;margin:16px 0;">
                  <p style="margin:4px 0;"><strong>Student ID:</strong> ${safeStudentId}</p>
                  <p style="margin:4px 0;"><strong>Course:</strong> ${safeCourse}</p>
                  <p style="margin:4px 0;"><strong>Total Fee:</strong> PKR ${totalFee.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Paid Amount:</strong> PKR ${paidAmount.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Remaining Fee:</strong> PKR ${remainingFee.toLocaleString()}</p>
                  <p style="margin:4px 0;"><strong>Payment Method:</strong> ${safeMethod}</p>
                  <p style="margin:4px 0;"><strong>Payment Status:</strong> ${paymentStatus}</p>
                  <p style="margin:4px 0;"><strong>Payment ID / TID:</strong> ${safeTid}</p>
                  <p style="margin:4px 0;"><strong>Batch Timing:</strong> ${safeTiming}</p>
                </div>
                <p style="font-size:13px;color:#94a3b8;">WhatsApp Support: 0301-4870303 · SkillAI Tech Institute Nankana</p>
              </div>
            `
          });
          studentEmailSent = true;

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
              `Course: ${course} (${mode} · ${timing})\n` +
              `Total Fee: PKR ${totalFee.toLocaleString()}\n` +
              `Paid Amount: PKR ${paidAmount.toLocaleString()}\n` +
              `Remaining Fee: PKR ${remainingFee.toLocaleString()}\n` +
              `Method: ${paymentMethod}\n` +
              `Status: ${paymentStatus}\n` +
              `Transaction ID: ${transactionId}\n` +
              `Sender Account: ${senderAccount || 'N/A'}\n` +
              `Payment Date: ${paymentDate}\n` +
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
            attachments: [
              {
                filename: rawFileName || `fee-receipt-${generatedStudentId}.${parsedReceipt.ext}`,
                content: Buffer.from(parsedReceipt.base64, 'base64'),
                contentType: parsedReceipt.mime
              }
            ]
          });
          adminEmailSent = true;
        } catch (emailErr) {
          console.error('Admission submit SMTP error:', emailErr);
        }
      }

      res.json({
        ok: true,
        studentId: generatedStudentId,
        totalFee,
        paidAmount,
        remainingFee,
        paymentMethod,
        paymentStatus,
        driveReceiptUrl,
        receiptFolderPath,
        sheetsSynced,
        syncReason,
        delivered: studentEmailSent || adminEmailSent,
        studentEmailSent,
        adminEmailSent,
        adminTarget: adminEmail
      });
    } finally {
      for (const k of lockKeys) inFlightAdmissionKeys.delete(k);
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillAI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillAI server:', err);
  process.exit(1);
});
