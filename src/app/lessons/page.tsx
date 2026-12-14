import Link from 'next/link';
import { lessons } from '@/lib/lessons';
import CurriculumModulesList from '@/components/content/CurriculumModulesList';

export default function LessonsPage() {
  const totalTopics  = lessons.reduce((s, l) => s + l.totalTopics, 0);
  const totalMinutes = lessons.reduce((s, l) => s + l.durationMinutes, 0);
  const totalHours   = Math.round(totalMinutes / 60);

  return (
    <div>

      {/* Header */}
      <div style={{ marginBottom: '36px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', color: '#a3a3a3', textTransform: 'uppercase', marginBottom: '8px' }}>
          Curriculum
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: '12px' }}>
          PLC Programming Curriculum
        </h1>
        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.7, maxWidth: '540px', marginBottom: '20px' }}>
          Comprehensive Siemens S7-1200/1500 & TIA Portal training curriculum — from hardware fundamentals to plant-wide SCADA integration.
        </p>

        {/* Stats row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { v: '15', l: 'Lessons' },
            { v: String(totalTopics), l: 'Video topics' },
            { v: `${totalHours}h`, l: 'Content' },
            { v: '5', l: 'Modules' },
            { v: '6', l: 'Hands-on Labs' },
          ].map(s => (
            <div key={s.l} style={{ padding: '10px 16px', border: '1px solid #e5e5e5', borderRadius: '8px', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0a0a0a', letterSpacing: '-0.03em' }}>{s.v}</div>
              <div style={{ fontSize: '11px', color: '#a3a3a3', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modules with Live Completion Progress */}
      <CurriculumModulesList lessons={lessons} />

      {/* Bottom CTA */}
      <div style={{ marginTop: '48px', padding: '28px 32px', background: '#f8f9ff', border: '1px solid #e5e5e5', borderRadius: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>
          Ready to Start?
        </div>
        <p style={{ fontSize: '13px', color: '#737373', marginBottom: '20px' }}>
          Start from Lesson 1 — no prior programming experience required.
        </p>
        <Link href="/lessons/01-programmable-control" className="btn-primary" style={{ background: '#1a3a6b' }}>
          Start Learning
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

    </div>
  );
}
