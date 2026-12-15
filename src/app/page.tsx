import Link from 'next/link';
import Image from 'next/image';
import SiteNav from '@/components/layout/SiteNav';
import { asset } from '@/lib/asset';
import { lessons, totalTopics } from '@/lib/lessons';
import { COURSE_MODULES } from '@/lib/progress';

const categories = [
  { label: 'Foundation',        color: '#1a3a6b' },
  { label: 'Programming',       color: '#c9a227' },
  { label: 'Signals & Control', color: '#dc2626' },
  { label: 'Networks & HMI',    color: '#7c3aed' },
  { label: 'Capstone',          color: '#16a34a' },
];

function getCategoryColor(id: number) {
  if (id <= 3)  return '#1a3a6b';
  if (id <= 7)  return '#c9a227';
  if (id <= 10) return '#dc2626';
  if (id <= 14) return '#7c3aed';
  return '#16a34a';
}

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', background: '#fff', color: '#0a0a0a' }}>

      {/* ── NAV (dùng chung toàn site — xem components/layout/SiteNav.tsx) ── */}
      <SiteNav layout="centered" position="fixed" />

      {/* ── HERO ── */}
      <section style={{ paddingTop: '110px', paddingBottom: '72px' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>

          {/* Heading */}
          <h1 className="anim-d1" style={{
            fontSize: 'clamp(2.75rem, 6vw, 5.5rem)',
            fontWeight: 800,
            lineHeight: 1.0,
            letterSpacing: '-0.04em',
            color: '#0a0a0a',
            marginBottom: '32px',
          }}>
            PLC<br />
            <span style={{ color: '#1a3a6b' }}>Programming</span>
          </h1>

          {/* CTA */}
          <div className="anim-d3" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '56px', justifyContent: 'center' }}>
            <Link href="/lessons/01-programmable-control" className="btn-primary" style={{ background: '#1a3a6b' }}>
              Start Learning
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link href="/lessons" className="btn-ghost">View Curriculum</Link>
          </div>

          {/* Stats */}
          <div className="anim-d3" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            border: '1px solid #e5e5e5',
            borderRadius: '10px',
            overflow: 'hidden',
          }}>
            {[
              { n: `${lessons.length}`,        label: 'Lessons' },
              { n: `${totalTopics}`,           label: 'Topics' },
              { n: `${COURSE_MODULES.length}`, label: 'Modules' },
            ].map((s, i) => (
              <div key={s.label} style={{
                padding: '22px 18px',
                borderRight: i < 2 ? '1px solid #e5e5e5' : 'none',
              }}>
                <div style={{ fontSize: '1.875rem', fontWeight: 800, letterSpacing: '-0.04em', color: '#0a0a0a', lineHeight: 1 }}>{s.n}</div>
                <div style={{ fontSize: '12px', color: '#a3a3a3', marginTop: '5px', fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CURRICULUM ── */}
      <section style={{ padding: '72px 24px', borderTop: '1px solid #f0f0f0' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: '#a3a3a3', marginBottom: '8px' }}>
                Curriculum
              </p>
              <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', lineHeight: 1.1 }}>
                {lessons.length} lessons, {totalTopics} topics
              </h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxWidth: '340px', justifyContent: 'flex-end' }}>
              {categories.map(c => (
                <span key={c.label} className="tag" style={{ fontSize: '11px', padding: '3px 10px' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.color, display: 'inline-block', flexShrink: 0 }} />
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: '10px', overflow: 'hidden' }}>
            {lessons.map((lesson, i) => {
              const color = getCategoryColor(lesson.id);
              return (
                <Link key={lesson.id} href={`/lessons/${lesson.slug}`} className="lesson-row"
                  style={{ borderBottom: i === lessons.length - 1 ? 'none' : '1px solid #f5f5f5' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#d4d4d4', minWidth: '22px', fontVariantNumeric: 'tabular-nums' }}>
                    {String(lesson.id).padStart(2, '0')}
                  </span>
                  <span style={{ width: 3, height: 28, borderRadius: 99, background: color, display: 'block', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#0a0a0a', letterSpacing: '-0.01em' }}>{lesson.title}</div>
                    <div style={{ fontSize: '12px', color: '#a3a3a3', marginTop: '2px' }}>{lesson.totalTopics} topics · {lesson.durationMinutes} min</div>
                  </div>
                  <span className="lesson-arrow">
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: '20px 24px', borderTop: '1px solid #ebebeb' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Image src={asset('/images/vnu-is-logo.png')} alt="VNU-IS" width={120} height={32} style={{ objectFit: 'contain', height: '28px', width: 'auto', opacity: 0.55 }} />
          <span style={{ fontSize: '12px', color: '#d4d4d4' }}>PLC Programming · International School, VNU Hanoi</span>
        </div>
      </footer>
    </div>
  );
}
