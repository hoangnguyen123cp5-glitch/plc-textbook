import Link from 'next/link';
import { lessons } from '@/lib/lessons';
import { COURSE_MODULES } from '@/lib/progress';
import IndustryLink from '@/components/industry/IndustryLink';
import CurriculumModulesList from '@/components/content/CurriculumModulesList';

export default function LessonsPage() {
  const totalTopics  = lessons.reduce((s, l) => s + l.totalTopics, 0);

  return (
    <div>

      {/* Header */}
      <div style={{ marginBottom: '36px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#a3a3a3', marginBottom: '8px' }}>
          Curriculum
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: '12px' }}>
          PLC Programming Curriculum
        </h1>
        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.7, maxWidth: '540px', marginBottom: '20px' }}>
          {lessons.length} lessons on Siemens PLCs and TIA Portal, from hardware and ladder logic to analog signals, PID, communication and fault diagnosis.
        </p>

        {/* Stats row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { v: String(lessons.length), l: 'Lessons' },
            { v: String(totalTopics), l: 'Topics' },
            { v: String(COURSE_MODULES.length), l: 'Modules' },
          ].map(s => (
            <div key={s.l} style={{ padding: '10px 16px', border: '1px solid #e5e5e5', borderRadius: '8px', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0a0a0a', letterSpacing: '-0.03em' }}>{s.v}</div>
              <div style={{ fontSize: '11px', color: '#a3a3a3', fontWeight: 600 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modules with Live Completion Progress */}
      <CurriculumModulesList lessons={lessons} />
      <IndustryLink />

      {/* Bottom CTA */}
      <div style={{ marginTop: '48px', padding: '28px 32px', background: '#f8f9ff', border: '1px solid #e5e5e5', borderRadius: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>
          Start with Lesson 01
        </div>
        <p style={{ fontSize: '13px', color: '#737373', marginBottom: '20px' }}>
          No prior programming experience is assumed.
        </p>
        <Link href="/lessons/01-programmable-control" className="btn-primary" style={{ background: '#1a3a6b' }}>
          Open Lesson 01
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

    </div>
  );
}
