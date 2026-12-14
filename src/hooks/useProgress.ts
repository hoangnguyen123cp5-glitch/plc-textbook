'use client';

import { useSyncExternalStore } from 'react';
import { ProgressData, defaultProgress } from '@/types/progress';
import { subscribeProgress } from '@/lib/progress';

const STORAGE_KEY = 'plc-textbook-progress';
let cachedRaw: string | null = null;
let cachedSnapshot: ProgressData = defaultProgress;

function getClientSnapshot(): ProgressData {
  if (typeof window === 'undefined') return defaultProgress;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = raw ? (JSON.parse(raw) as ProgressData) : defaultProgress;
    return cachedSnapshot;
  } catch {
    return defaultProgress;
  }
}

function getServerSnapshot(): ProgressData {
  return defaultProgress;
}

export function useProgress(): ProgressData {
  return useSyncExternalStore(subscribeProgress, getClientSnapshot, getServerSnapshot);
}
