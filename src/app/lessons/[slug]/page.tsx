import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getLessonBySlug, lessons } from '@/lib/lessons';
import { getModuleForLessonId } from '@/lib/progress';
import { lessonContent } from '@/data/lesson-content';
import LessonMathBlock from '@/components/ui/LessonMathBlock';
import LessonDownloads from '@/components/content/LessonDownloads';
import LessonVideo from '@/components/content/LessonVideo';
import LessonAnimationWrapper from '@/components/animations/LessonAnimationWrapper';
import LessonPaginatedPresentation from '@/components/content/LessonPaginatedPresentation';
import LessonTopicsTracker, { LessonHeroLaunchCard } from '@/components/content/LessonTopicsTracker';

function getCategoryColor(id: number) {
  if (id <= 3)  return '#1a3a6b';
  if (id <= 7)  return '#c9a227';
  if (id <= 10) return '#dc2626';
  if (id <= 14) return '#7c3aed';
  return '#16a34a';
}

export async function generateStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();

  const color = getCategoryColor(lesson.id);
  const prevLesson = lessons.find(l => l.id === lesson.id - 1);
  const nextLesson = lessons.find(l => l.id === lesson.id + 1);
  const c = lessonContent[lesson.slug];
  const firstTopicSlug = lesson.topics[0]?.slug;
  const currentModule = getModuleForLessonId(lesson.id);
  const moduleLessons = lessons
    .filter((l) => (currentModule.lessonIds as readonly number[]).includes(l.id))
    .map((l) => ({
      id: l.id,
      slug: l.slug,
      title: l.title,
      totalTopics: l.totalTopics,
      firstTopicSlug: l.topics[0]?.slug,
    }));
  const nextLessonSummary = nextLesson
    ? {
        id: nextLesson.id,
        slug: nextLesson.slug,
        title: nextLesson.title,
        firstTopicSlug: nextLesson.topics[0]?.slug,
      }
    : undefined;

  if (slug === '10-closed-loop-pid') {
    return (
      <LessonPaginatedPresentation
        lesson={lesson}
        content={c}
        prevLesson={prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : undefined}
        nextLesson={nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : undefined}
      />
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '13px', color: '#64748b', flexWrap: 'wrap' }}>
        <Link href="/lessons" style={{ color: '#64748b', textDecoration: 'none', fontWeight: 500 }} className="nav-link">
          Course lessons
        </Link>
        <span>/</span>
        <span style={{ color: color, fontWeight: 700 }}>{currentModule.label}</span>
        <span>/</span>
        <span style={{ color: '#0f172a', fontWeight: 600 }}>Lesson {String(lesson.id).padStart(2, '0')}</span>
      </div>

      {/* Hero Presentation Header */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '32px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
        marginBottom: '28px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <span style={{ width: 4, height: 28, borderRadius: 99, background: color, display: 'block' }} />
          <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.08em', color: color, textTransform: 'uppercase' }}>
            Lesson {String(lesson.id).padStart(2, '0')} · {lesson.lab}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap', marginBottom: '16px' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
              <span style={{ fontSize: '38px', lineHeight: 1 }}>{lesson.icon}</span>
              <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', color: '#0f172a', lineHeight: 1.2, margin: 0 }}>
                {lesson.title}
              </h1>
            </div>
            <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, margin: 0 }}>
              {lesson.description}
            </p>
          </div>

          {/* Quick Launch CTA Card (Live Progress Aware) */}
          {firstTopicSlug && (
            <LessonHeroLaunchCard
              lessonId={lesson.id}
              lessonSlug={lesson.slug}
              color={color}
              topics={lesson.topics}
              moduleShortLabel={currentModule.shortLabel}
              moduleLessons={moduleLessons}
              nextLesson={nextLessonSummary}
            />
          )}
        </div>

        {/* Badges / Meta row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
          {[
            { label: `${lesson.totalTopics} topics` },
            { label: `About ${lesson.durationMinutes} min` },
            { label: `Format: ${lesson.lab}` },
            { label: lesson.session === 2 ? '2 sessions' : '1 session' },
          ].map(m => (
            <span key={m.label} style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#334155',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              padding: '4px 10px',
              borderRadius: '6px',
            }}>
              {m.label}
            </span>
          ))}
        </div>
      </div>

      {/* CLO & Learning Objectives */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '20px',
        marginBottom: '28px',
      }}>
        {/* CLO */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '20px 24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <span style={{ fontSize: '18px' }}>🎯</span>
            <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.08em', color: color, textTransform: 'uppercase' }}>
              Course learning outcome (CLO)
            </span>
          </div>
          <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.65, margin: 0 }}>
            {lesson.clo}
          </p>
          {c?.overview && (
            <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                Lesson overview
              </span>
              <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                {c.overview.split('. ').slice(0, 2).join('. ') + '.'}
              </p>
            </div>
          )}
        </div>

        {/* Objectives */}
        {c?.objectives && (
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '18px' }}>📋</span>
              <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.08em', color: '#0f172a', textTransform: 'uppercase' }}>
                Learning objectives
              </span>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {c.objectives.map((obj, i) => (
                <li key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                  <span style={{
                    minWidth: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: `${color}18`,
                    color: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 800,
                    flexShrink: 0,
                    marginTop: '1px',
                  }}>
                    {i + 1}
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Topics in this Lesson (Live Progress Tracker & Continuous Flow Directory) */}
      <LessonTopicsTracker
        lessonId={lesson.id}
        lessonSlug={lesson.slug}
        lessonTitle={lesson.title}
        color={color}
        topics={lesson.topics}
        moduleLabel={currentModule.label}
        moduleShortLabel={currentModule.shortLabel}
        moduleLessons={moduleLessons}
        nextLesson={nextLessonSummary}
      />

      {/* Video & Software Downloads */}
      <div style={{ marginBottom: '28px' }}>
        <LessonVideo lessonSlug={slug} color={color} />
        <LessonDownloads slug={slug} />
        <LessonMathBlock slug={slug} />
      </div>

      {/* Featured Interactive Simulator Preview */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span style={{ fontSize: '18px' }}>⚡</span>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Featured interactive simulation
          </h3>
        </div>
        <LessonAnimationWrapper slug={slug} />
      </div>

      {/* Review Questions */}
      {c?.review && (
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '36px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontSize: '18px' }}>❓</span>
            <h3 style={{ fontSize: '14px', fontWeight: 800, letterSpacing: '0.04em', color: '#1a3a6b', textTransform: 'uppercase', margin: 0 }}>
              Review questions
            </h3>
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {c.review.map((q, i) => (
              <li key={i} style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
                {q}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Prev / Next Lesson Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '24px', borderTop: '1px solid #e2e8f0', gap: '14px' }}>
        {prevLesson ? (
          <Link
            href={`/lessons/${prevLesson.slug}`}
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 18px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              transition: 'all 0.15s',
              flex: 1,
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#64748b', flexShrink: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', marginBottom: '2px', fontWeight: 700 }}>
                Previous lesson
              </div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '13.5px' }}>
                {prevLesson.title}
              </div>
            </div>
          </Link>
        ) : <div />}

        {nextLesson && (
          <Link
            href={`/lessons/${nextLesson.slug}`}
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              padding: '12px 18px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              transition: 'all 0.15s',
              flex: 1,
              textAlign: 'right',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', marginBottom: '2px', fontWeight: 700 }}>
                Next lesson
              </div>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '13.5px' }}>
                {nextLesson.title}
              </div>
            </div>
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#64748b', flexShrink: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        )}
      </div>
    </div>
  );
}
