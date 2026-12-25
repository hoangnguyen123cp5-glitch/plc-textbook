import { useSyncExternalStore } from 'react';
import { getLesson } from '@/content';
import { useProgress } from '@/hooks/useProgress';
import { ADMIN_CODE } from './adminCode';

/**
 * Access to the chapter after the course (/industry).
 * A student gets it by finishing every topic of the last lesson and answering its Quick Check correctly;
 * a teacher gets it with the admin code. Both are remembered in this browser only.
 * The site is static, so this hides the chapter but cannot protect it.
 */

export const LAST_LESSON_SLUG = '15-system-integration';

const STORAGE_KEY = 'plc-textbook-after-course';

interface Access {
  /** Topics of the last lesson whose Quick Check was answered correctly. */
  passed: string[];
  admin: boolean;
}

const NO_ACCESS: Access = { passed: [], admin: false };
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Access = NO_ACCESS;

function read(): Access {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cached;
    const data = raw ? JSON.parse(raw) : {};
    cached = { passed: Array.isArray(data.passed) ? data.passed : [], admin: data.admin === true };
  } catch {
    cached = NO_ACCESS;
  }
  cachedRaw = raw;
  return cached;
}

function write(next: Access): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the chapter stays hidden.
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** Every topic of the last lesson ends with a Quick Check. */
function requiredTopics(): string[] {
  return getLesson(LAST_LESSON_SLUG)?.topicOrder ?? [];
}

export function useIndustryAccess() {
  const access = useSyncExternalStore(subscribe, read, () => NO_ACCESS);
  const completed = useProgress().lessons[LAST_LESSON_SLUG]?.completedTopics ?? [];
  const topics = requiredTopics();
  const passedCount = topics.filter((t) => access.passed.includes(t) && completed.includes(t)).length;
  const finished = topics.length > 0 && passedCount === topics.length;
  return { open: access.admin || finished, admin: access.admin, passedCount, totalCount: topics.length };
}

export function recordQuickCheckPassed(lessonSlug: string, topicSlug: string): void {
  if (lessonSlug !== LAST_LESSON_SLUG) return;
  const access = read();
  if (!access.passed.includes(topicSlug)) write({ ...access, passed: [...access.passed, topicSlug] });
}

export function setAdmin(admin: boolean): void {
  write({ ...read(), admin });
}

/** Compares a typed code with the stored hash. Needs https or localhost, like all of Web Crypto. */
export async function isAdminCode(code: string): Promise<boolean> {
  const bytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(ADMIN_CODE.salt), iterations: ADMIN_CODE.iterations },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('') === ADMIN_CODE.hash;
}
