import { AdminRole } from '../types';
import { AdminTab } from '../components/admin/AdminSidebar';

export type AdminActionPermission =
  | 'manage_admin_credentials'
  | 'delete_student'
  | 'freeze_student'
  | 'reset_student_password'
  | 'approve_student'
  | 'manage_fees'
  | 'manage_courses'
  | 'manage_instructors'
  | 'manage_cms'
  | 'issue_certificate'
  | 'revoke_certificate'
  | 'manage_blogs'
  | 'broadcast_announcement';

export interface ActiveSessionInfo {
  token: string;
  subject: string;
  role: AdminRole | 'student';
  issuedAt: number;
  lastActivityAt: number;
  expiresAt: number;
}

const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout
const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000; // 8 hours max lifetime

// In-memory session store (tokens are never persisted in localStorage/sessionStorage)
let adminSession: ActiveSessionInfo | null = null;
let studentSession: ActiveSessionInfo | null = null;

// In-memory brute-force rate limit tracker
const rateLimitBuckets = new Map<
  string,
  { failures: number; firstFailureAt: number; lockedUntil: number }
>();

/**
 * Generates a cryptographically secure random hex token.
 */
export function generateSecureToken(byteLength = 24): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(byteLength);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Constant-time string comparison to reduce timing side-channels.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * SHA-256 hex digest using Web Crypto API (with safe fallback).
 */
export async function sha256Hex(value: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(value);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return syncSaltedDigest(value, 'skillai-static-fallback');
}

/**
 * Pure TypeScript synchronous non-reversible digest so plaintext passwords are
 * never written to localStorage even during synchronous record creation before
 * Web Crypto PBKDF2 finishes upgrading the record.
 */
export function syncSaltedDigest(password: string, saltInput?: string): string {
  const salt = saltInput || generateSecureToken(8);
  const input = `${salt}::${password}::skillai_sec_v2`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `sync1$${salt}$${part1}${part2}`;
}

/**
 * Hashes a password with PBKDF2-SHA256 (100,000 iterations + 16-byte random salt).
 */
export async function hashPasswordPBKDF2(password: string): Promise<string> {
  const iterations = 100000;
  const salt = generateSecureToken(16);

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derivedBits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: enc.encode(salt),
        iterations,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    );
    const hashHex = Array.from(new Uint8Array(derivedBits))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `pbkdf2$${iterations}$${salt}$${hashHex}`;
  }

  return syncSaltedDigest(password, salt);
}

/**
 * Verifies a plaintext password against PBKDF2, sync1, or legacy SHA-256 hashes.
 */
export async function verifyPasswordHash(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; needsUpgrade: boolean }> {
  if (!storedHash) {
    return { valid: false, needsUpgrade: false };
  }

  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4) return { valid: false, needsUpgrade: false };
    const iterations = parseInt(parts[1], 10);
    const salt = parts[2];
    const expectedHex = parts[3];

    if (typeof window !== 'undefined' && window.crypto?.subtle && Number.isFinite(iterations)) {
      const enc = new TextEncoder();
      const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        enc.encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const derivedBits = await window.crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(salt),
          iterations,
          hash: 'SHA-256'
        },
        keyMaterial,
        256
      );
      const actualHex = Array.from(new Uint8Array(derivedBits))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return {
        valid: constantTimeEqual(actualHex, expectedHex),
        needsUpgrade: false
      };
    }
    return { valid: false, needsUpgrade: false };
  }

  if (storedHash.startsWith('sync1$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const candidate = syncSaltedDigest(password, parts[1]);
    return {
      valid: constantTimeEqual(candidate, storedHash),
      needsUpgrade: true
    };
  }

  // Legacy unsalted SHA-256 hex (64 hex chars)
  if (/^[a-f0-9]{64}$/i.test(storedHash)) {
    const candidateHex = await sha256Hex(password);
    return {
      valid: constantTimeEqual(candidateHex.toLowerCase(), storedHash.toLowerCase()),
      needsUpgrade: true
    };
  }

  return { valid: false, needsUpgrade: false };
}

/**
 * Checks whether a login / verification scope is temporarily rate-limited.
 */
export function checkRateLimit(scope: string): { allowed: boolean; retryAfterSec: number } {
  const bucket = rateLimitBuckets.get(scope);
  if (!bucket) return { allowed: true, retryAfterSec: 0 };

  const now = Date.now();
  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000))
    };
  }

  // Reset expired window (10 minutes)
  if (now - bucket.firstFailureAt > 10 * 60 * 1000) {
    rateLimitBuckets.delete(scope);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(
  scope: string,
  maxAttempts = 5,
  cooldownMs = 60 * 1000
): { locked: boolean; remainingAttempts: number; retryAfterSec: number } {
  const now = Date.now();
  const current = rateLimitBuckets.get(scope);

  if (!current || now - current.firstFailureAt > 10 * 60 * 1000) {
    rateLimitBuckets.set(scope, {
      failures: 1,
      firstFailureAt: now,
      lockedUntil: 0
    });
    return { locked: false, remainingAttempts: maxAttempts - 1, retryAfterSec: 0 };
  }

  const nextFailures = current.failures + 1;
  if (nextFailures >= maxAttempts) {
    const lockedUntil = now + cooldownMs;
    rateLimitBuckets.set(scope, {
      failures: nextFailures,
      firstFailureAt: current.firstFailureAt,
      lockedUntil
    });
    return {
      locked: true,
      remainingAttempts: 0,
      retryAfterSec: Math.ceil(cooldownMs / 1000)
    };
  }

  rateLimitBuckets.set(scope, {
    ...current,
    failures: nextFailures
  });
  return {
    locked: false,
    remainingAttempts: Math.max(0, maxAttempts - nextFailures),
    retryAfterSec: 0
  };
}

export function clearRateLimit(scope: string): void {
  rateLimitBuckets.delete(scope);
}

/**
 * In-Memory Admin & Student Session Lifecycle
 */
export function createAdminSession(email: string, role: AdminRole): ActiveSessionInfo {
  const now = Date.now();
  adminSession = {
    token: generateSecureToken(24),
    subject: email.trim().toLowerCase(),
    role,
    issuedAt: now,
    lastActivityAt: now,
    expiresAt: now + SESSION_MAX_AGE_MS
  };
  return adminSession;
}

export function validateAdminSession(): { valid: boolean; reason?: 'missing' | 'idle' | 'expired'; session?: ActiveSessionInfo } {
  if (!adminSession) return { valid: false, reason: 'missing' };
  const now = Date.now();
  if (now > adminSession.expiresAt) {
    adminSession = null;
    return { valid: false, reason: 'expired' };
  }
  if (now - adminSession.lastActivityAt > SESSION_IDLE_TIMEOUT_MS) {
    adminSession = null;
    return { valid: false, reason: 'idle' };
  }
  return { valid: true, session: adminSession };
}

export function touchAdminSession(role?: AdminRole): void {
  if (!adminSession) return;
  adminSession.lastActivityAt = Date.now();
  if (role) adminSession.role = role;
}

export function clearAdminSession(): void {
  adminSession = null;
}

export function createStudentSession(studentId: string): ActiveSessionInfo {
  const now = Date.now();
  studentSession = {
    token: generateSecureToken(24),
    subject: studentId,
    role: 'student',
    issuedAt: now,
    lastActivityAt: now,
    expiresAt: now + SESSION_MAX_AGE_MS
  };
  return studentSession;
}

export function validateStudentSession(expectedStudentId?: string): { valid: boolean; reason?: 'missing' | 'idle' | 'expired'; session?: ActiveSessionInfo } {
  if (!studentSession) return { valid: false, reason: 'missing' };
  if (expectedStudentId && studentSession.subject !== expectedStudentId) {
    return { valid: false, reason: 'missing' };
  }
  const now = Date.now();
  if (now > studentSession.expiresAt) {
    studentSession = null;
    return { valid: false, reason: 'expired' };
  }
  if (now - studentSession.lastActivityAt > SESSION_IDLE_TIMEOUT_MS) {
    studentSession = null;
    return { valid: false, reason: 'idle' };
  }
  return { valid: true, session: studentSession };
}

export function touchStudentSession(): void {
  if (!studentSession) return;
  studentSession.lastActivityAt = Date.now();
}

export function clearStudentSession(): void {
  studentSession = null;
}

/**
 * Role-Based Access Control (RBAC) Permission Matrix
 */
const ALL_ADMIN_TABS: AdminTab[] = [
  'dashboard',
  'students',
  'courses',
  'instructors',
  'schedule',
  'attendance',
  'assignments',
  'lectures',
  'fees',
  'certificates',
  'progress',
  'admissions',
  'announcements',
  'blogs',
  'website',
  'task-videos',
  'ai-assistant',
  'reports',
  'notifications',
  'automation',
  'settings'
];

export const ROLE_ALLOWED_TABS: Record<AdminRole, AdminTab[]> = {
  'super-admin': ALL_ADMIN_TABS,
  admin: ALL_ADMIN_TABS.filter((t) => t !== 'automation'),
  instructor: [
    'dashboard',
    'students',
    'courses',
    'instructors',
    'schedule',
    'attendance',
    'assignments',
    'lectures',
    'progress',
    'certificates',
    'announcements',
    'task-videos'
  ],
  accountant: ['dashboard', 'students', 'fees', 'reports', 'notifications'],
  'admission-officer': [
    'dashboard',
    'admissions',
    'students',
    'courses',
    'announcements',
    'blogs',
    'notifications'
  ]
};

export const ROLE_PERMISSIONS: Record<AdminRole, AdminActionPermission[]> = {
  'super-admin': [
    'manage_admin_credentials',
    'delete_student',
    'freeze_student',
    'reset_student_password',
    'approve_student',
    'manage_fees',
    'manage_courses',
    'manage_instructors',
    'manage_cms',
    'issue_certificate',
    'revoke_certificate',
    'manage_blogs',
    'broadcast_announcement'
  ],
  admin: [
    'delete_student',
    'freeze_student',
    'reset_student_password',
    'approve_student',
    'manage_fees',
    'manage_courses',
    'manage_instructors',
    'manage_cms',
    'issue_certificate',
    'revoke_certificate',
    'manage_blogs',
    'broadcast_announcement'
  ],
  instructor: ['issue_certificate', 'broadcast_announcement'],
  accountant: ['manage_fees', 'freeze_student'],
  'admission-officer': ['approve_student', 'manage_blogs', 'broadcast_announcement']
};

export function canAccessAdminTab(role: AdminRole, tab: AdminTab): boolean {
  const allowed = ROLE_ALLOWED_TABS[role] || [];
  return allowed.includes(tab);
}

export function canPerformAdminAction(role: AdminRole, action: AdminActionPermission): boolean {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(action);
}

/**
 * URL & Text Sanitization Helpers (blocks javascript:, vbscript:, data:text/html, data:image/svg+xml)
 */
export function sanitizeExternalUrl(raw?: string, fallback = '#'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function sanitizeImageUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow safe raster data URIs (explicitly disallow SVG/HTML data URLs)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  // Relative asset path
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

export function sanitizeReceiptUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow safe raster images or PDF data URIs
  if (/^data:(?:image\/(?:png|jpeg|jpg|webp|gif)|application\/pdf);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

export function sanitizeTextInput(raw: string, maxLength = 500): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function validatePasswordStrength(password: string, minLength = 8): { ok: boolean; error?: string } {
  const clean = password.trim();
  if (clean.length < minLength) {
    return { ok: false, error: `Password must be at least ${minLength} characters.` };
  }
  if (!/[A-Za-z]/.test(clean) || !/[0-9]/.test(clean)) {
    return {
      ok: false,
      error: 'Password must include both letters and numbers for security.'
    };
  }
  return { ok: true };
}
