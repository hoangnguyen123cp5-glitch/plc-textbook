'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { lessons } from '@/lib/lessons';
import type { ProgressData } from '@/types/progress';

import ProgressMark from '@/components/content/ProgressMark';
const KEY = 'plc-textbook-progress';
const subscribe = (cb: () => void) => { window.addEventListener('storage', cb); return () => window.removeEventListener('storage', cb); };
const read = () => window.localStorage.getItem(KEY) || '';

export default function ProgressPage() {
  const raw = useSyncExternalStore(subscribe, read, () => '');
  let data: ProgressData | null = null;
  try { data = raw ? (JSON.parse(raw) as ProgressData) : null; } catch { data = null; }
  const done = (slug: string) => data?.lessons?.[slug]?.completedTopics?.length ?? 0;
  const totalTopics = lessons.reduce((s, l) => s + l.totalTopics, 0);
  const doneTopics = lessons.reduce((s, l) => s + Math.min(done(l.slug), l.totalTopics), 0);
  const pct = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#a3a3a3', marginBottom: '8px' }}>
          Tracking
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: '8px' }}>
          My Progress
        </h1>
        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.6 }}>
          A topic is marked complete when you reach its last slide. Progress is stored in this browser only.
        </p>
      </div>

      <div style={{ border: '1px solid #e5e5e5', borderRadius: '12px', padding: '20px 24px', marginBottom: '20px', background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '10px' }}>
          <span>{doneTopics} of {totalTopics} topics completed</span><span>{pct}%</span>
        </div>
        <div style={{ height: '10px', background: '#eef2f6', borderRadius: '5px', overflow: 'hidden' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: '#1a3a6b' }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {lessons.map(l => {
          const d = Math.min(done(l.slug), l.totalTopics);
          const p = l.totalTopics ? Math.round((d / l.totalTopics) * 100) : 0;
          return (
            <Link key={l.slug} href={`/lessons/${l.slug}`} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 64px', gap: '14px', alignItems: 'center', padding: '12px 16px', border: '1px solid #e5e5e5', borderRadius: '8px', background: '#fff', textDecoration: 'none', color: '#0a0a0a' }}>
              <span style={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ProgressMark state={d === l.totalTopics && l.totalTopics > 0 ? 'done' : d > 0 ? 'current' : 'todo'} color="#1a3a6b" />
                Lesson {String(l.id).padStart(2, '0')}: {l.title}
              </span>
              <span style={{ height: '8px', background: '#eef2f6', borderRadius: '4px', overflow: 'hidden' }}>
                <span style={{ display: 'block', width: `${p}%`, height: '100%', background: '#1a3a6b' }} />
              </span>
              <span style={{ fontSize: '13px', color: '#525252', textAlign: 'right' }}>{d}/{l.totalTopics}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
