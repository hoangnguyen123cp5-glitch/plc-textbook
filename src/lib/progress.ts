import { ProgressData, LessonProgress, defaultProgress } from '@/types/progress';

const STORAGE_KEY = 'plc-textbook-progress';

export function getProgress(): ProgressData {
  // Always return a fresh copy: callers mutate the result before saving it,
  // and the shared defaultProgress must stay empty.
  if (typeof window === 'undefined') return structuredClone(defaultProgress);
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return structuredClone(defaultProgress);
    return JSON.parse(stored) as ProgressData;
  } catch {
    return structuredClone(defaultProgress);
  }
}

export const COURSE_MODULES = [
  { id: 1, label: 'Module 1 — Foundation', shortLabel: 'Module 1', lessonIds: [1, 2, 3], color: '#1a3a6b', bg: '#f0f4ff' },
  { id: 2, label: 'Module 2 — Programming', shortLabel: 'Module 2', lessonIds: [4, 5, 6, 7], color: '#c9a227', bg: '#fffbeb' },
  { id: 3, label: 'Module 3 — Signals & Control', shortLabel: 'Module 3', lessonIds: [8, 9, 10], color: '#dc2626', bg: '#fff5f5' },
  { id: 4, label: 'Module 4 — Networks & HMI', shortLabel: 'Module 4', lessonIds: [11, 12, 13, 14], color: '#7c3aed', bg: '#faf5ff' },
  { id: 5, label: 'Module 5 — Capstone', shortLabel: 'Module 5', lessonIds: [15], color: '#16a34a', bg: '#f0fdf4' },
] as const;

export function getModuleForLessonId(lessonId: number) {
  return COURSE_MODULES.find((m) => (m.lessonIds as readonly number[]).includes(lessonId)) || COURSE_MODULES[0];
}

export const PROGRESS_UPDATED_EVENT = 'plc-progress-updated';

export function saveProgress(data: ProgressData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
}

export function subscribeProgress(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onChange();
  window.addEventListener(PROGRESS_UPDATED_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(PROGRESS_UPDATED_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function markLessonComplete(lessonSlug: string, allTopicSlugs: string[] = []): void {
  const progress = getProgress();
  if (!progress.lessons[lessonSlug]) {
    progress.lessons[lessonSlug] = {
      completed: false,
      completedTopics: [],
      quizScore: null,
      quizTotal: null,
      lastVisited: new Date().toISOString(),
      timeSpentMinutes: 0,
    };
  }
  const lesson = progress.lessons[lessonSlug];
  for (const ts of allTopicSlugs) {
    if (!lesson.completedTopics.includes(ts)) lesson.completedTopics.push(ts);
  }
  lesson.completed = true;
  lesson.lastVisited = new Date().toISOString();
  recalculateOverall(progress);
  saveProgress(progress);
}

export function getLessonProgress(lessonSlug: string): LessonProgress {
  const progress = getProgress();
  return progress.lessons[lessonSlug] || {
    completed: false,
    completedTopics: [],
    quizScore: null,
    quizTotal: null,
    lastVisited: '',
    timeSpentMinutes: 0,
  };
}

export function markTopicComplete(lessonSlug: string, topicSlug: string, totalTopics?: number): void {
  const progress = getProgress();
  if (!progress.lessons[lessonSlug]) {
    progress.lessons[lessonSlug] = {
      completed: false,
      completedTopics: [],
      quizScore: null,
      quizTotal: null,
      lastVisited: new Date().toISOString(),
      timeSpentMinutes: 0,
    };
  }
  const lesson = progress.lessons[lessonSlug];
  if (!lesson.completedTopics.includes(topicSlug)) {
    lesson.completedTopics.push(topicSlug);
  }
  if (totalTopics && lesson.completedTopics.length >= totalTopics) lesson.completed = true;
  lesson.lastVisited = new Date().toISOString();
  recalculateOverall(progress);
  saveProgress(progress);
}

export function saveQuizScore(lessonSlug: string, score: number, total: number): void {
  const progress = getProgress();
  if (!progress.lessons[lessonSlug]) {
    progress.lessons[lessonSlug] = {
      completed: false,
      completedTopics: [],
      quizScore: null,
      quizTotal: null,
      lastVisited: new Date().toISOString(),
      timeSpentMinutes: 0,
    };
  }
  progress.lessons[lessonSlug].quizScore = score;
  progress.lessons[lessonSlug].quizTotal = total;
  recalculateOverall(progress);
  saveProgress(progress);
}

export function updateStreak(): void {
  const progress = getProgress();
  const today = new Date().toISOString().split('T')[0];
  if (progress.lastStudyDate === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (progress.lastStudyDate === yesterday) {
    progress.streak += 1;
  } else {
    progress.streak = 1;
  }
  progress.lastStudyDate = today;
  saveProgress(progress);
}

function recalculateOverall(progress: ProgressData): void {
  const totalLessons = 15;
  const completedLessons = Object.values(progress.lessons).filter(l => l.completed).length;
  progress.overallPercentage = Math.round((completedLessons / totalLessons) * 100);
}

export function exportProgress(): string {
  return JSON.stringify(getProgress(), null, 2);
}

export function importProgress(json: string): boolean {
  try {
    const data = JSON.parse(json) as ProgressData;
    saveProgress(data);
    return true;
  } catch {
    return false;
  }
}
