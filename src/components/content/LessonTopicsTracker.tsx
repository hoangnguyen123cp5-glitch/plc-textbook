'use client';

import React from 'react';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';

export interface TrackerTopic {
  slug: string;
  title: string;
  durationMinutes: number;
}

export interface TrackerModuleLesson {
  id: number;
  slug: string;
  title: string;
  totalTopics: number;
  firstTopicSlug?: string;
}

interface SharedProps {
  lessonId: number;
  lessonSlug: string;
  lessonTitle: string;
  color: string;
  topics: TrackerTopic[];
  moduleLabel: string;
  moduleShortLabel: string;
  moduleLessons: TrackerModuleLesson[];
  nextLesson?: {
    id: number;
    slug: string;
    title: string;
    firstTopicSlug?: string;
  };
}

export function LessonHeroLaunchCard({
  lessonId,
  lessonSlug,
  color,
  topics,
  moduleShortLabel,
  moduleLessons,
  nextLesson,
}: Omit<SharedProps, 'lessonTitle' | 'moduleLabel'>) {
  const progress = useProgress();
  const completedSlugs = progress.lessons[lessonSlug]?.completedTopics || [];
  const completedCount = topics.filter((t) => completedSlugs.includes(t.slug)).length;
  const totalCount = topics.length;
  const isLessonDone = totalCount > 0 && completedCount >= totalCount;
  const nextTopic = topics.find((t) => !completedSlugs.includes(t.slug)) || topics[0];

  const modDoneLessons = moduleLessons.filter((ml) => {
    const lp = progress.lessons[ml.slug];
    return !!(lp?.completed || (ml.totalTopics > 0 && (lp?.completedTopics?.length || 0) >= ml.totalTopics));
  }).length;
  const isModuleDone = moduleLessons.length > 0 && modDoneLessons >= moduleLessons.length;

  if (!nextTopic) return null;

  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  let ctaHref = `/lessons/${lessonSlug}/${nextTopic.slug}`;
  let ctaText = completedCount === 0
    ? '▶ Start continuous lesson'
    : `▶ Continue: ${nextTopic.title.match(/^(\d+\.\d+)/)?.[1] || 'Next topic'}`;
  let ctaBg = color;

  if (isLessonDone && nextLesson) {
    ctaHref = nextLesson.firstTopicSlug
      ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}`
      : `/lessons/${nextLesson.slug}`;
    ctaText = `▶ Next: Lesson ${String(nextLesson.id).padStart(2, '0')}`;
    ctaBg = '#16a34a';
  } else if (isLessonDone) {
    ctaHref = `/lessons/${lessonSlug}/${topics[0].slug}`;
    ctaText = '↺ Review from Topic 1';
    ctaBg = '#16a34a';
  }

  return (
    <div style={{
      background: isLessonDone ? '#f0fdf4' : '#f8fafc',
      border: `1.5px solid ${isLessonDone ? '#86efac' : `${color}40`}`,
      borderRadius: '12px',
      padding: '20px 24px',
      minWidth: '280px',
      maxWidth: '350px',
      flex: '1',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '8px' }}>
        <span style={{ fontSize: '11px', fontWeight: 800, color: isLessonDone ? '#15803d' : color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {isModuleDone
            ? `🏆 ${moduleShortLabel} Complete`
            : isLessonDone
            ? `✓ Lesson ${String(lessonId).padStart(2, '0')} Complete`
            : `${moduleShortLabel} · Continuous Deck`}
        </span>
        <span style={{ fontSize: '11.5px', fontWeight: 800, color: isLessonDone ? '#15803d' : '#334155' }}>
          {completedCount}/{totalCount} ({pct}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', marginBottom: '10px' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: isLessonDone ? '#16a34a' : color,
          transition: 'width 0.3s ease',
        }} />
      </div>

      <div style={{ fontSize: '12.5px', color: '#334155', marginBottom: '14px', lineHeight: 1.5 }}>
        {isLessonDone
          ? `${moduleShortLabel} status: ${modDoneLessons}/${moduleLessons.length} lessons completed.`
          : completedCount === 0
          ? 'Learn seamlessly from Topic 1 to the end without returning to the menu.'
          : `Up next: ${nextTopic.title}`}
      </div>

      <Link
        href={ctaHref}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          background: ctaBg,
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '13.5px',
          padding: '11px 16px',
          borderRadius: '8px',
          textDecoration: 'none',
          boxShadow: `0 4px 12px ${ctaBg}33`,
          transition: 'all 0.2s',
        }}
      >
        <span>{ctaText}</span>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}

export default function LessonTopicsTracker({
  lessonId,
  lessonSlug,
  lessonTitle,
  color,
  topics,
  moduleLabel,
  moduleShortLabel,
  moduleLessons,
  nextLesson,
}: SharedProps) {
  const progress = useProgress();
  const completedSlugs = progress.lessons[lessonSlug]?.completedTopics || [];
  const completedCount = topics.filter((t) => completedSlugs.includes(t.slug)).length;
  const totalCount = topics.length;
  const isLessonDone = totalCount > 0 && completedCount >= totalCount;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const nextTopicIndex = topics.findIndex((t) => !completedSlugs.includes(t.slug));
  const activeNextTopic = nextTopicIndex >= 0 ? topics[nextTopicIndex] : topics[0];

  const remainingMinutes = topics
    .filter((t) => !completedSlugs.includes(t.slug))
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  const modDoneLessons = moduleLessons.filter((ml) => {
    const lp = progress.lessons[ml.slug];
    return !!(lp?.completed || (ml.totalTopics > 0 && (lp?.completedTopics?.length || 0) >= ml.totalTopics));
  }).length;
  const isModuleDone = moduleLessons.length > 0 && modDoneLessons >= moduleLessons.length;

  return (
    <div style={{ marginBottom: '32px' }}>
      {/* Header + Progress Banner */}
      <div style={{
        background: isLessonDone ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : '#ffffff',
        border: `1.5px solid ${isLessonDone ? '#86efac' : '#e2e8f0'}`,
        borderRadius: '14px',
        padding: '20px 22px',
        marginBottom: '18px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Lesson {String(lessonId).padStart(2, '0')} Learning Path
              </h2>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: '999px',
                background: isLessonDone ? '#16a34a' : `${color}15`,
                color: isLessonDone ? '#ffffff' : color,
              }}>
                {isLessonDone
                  ? `✓ ${totalCount}/${totalCount} Completed`
                  : `${completedCount} of ${totalCount} Completed (${pct}%)`}
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: '999px',
                background: isModuleDone ? '#dcfce7' : '#f1f5f9',
                color: isModuleDone ? '#15803d' : '#475569',
                border: `1px solid ${isModuleDone ? '#86efac' : '#e2e8f0'}`,
              }}>
                {isModuleDone
                  ? `🏆 ${moduleShortLabel}: All ${moduleLessons.length} Lessons Done`
                  : `${moduleShortLabel}: ${modDoneLessons}/${moduleLessons.length} Lessons Done`}
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>
              {isLessonDone
                ? `You have completed every topic in ${lessonTitle}! ${
                    isModuleDone
                      ? `${moduleLabel} is now 100% complete.`
                      : `Finish the remaining lesson(s) in ${moduleShortLabel} to complete the module.`
                  }`
                : `Continuous slide flow — start once and advance seamlessly through all ${totalCount} topics (~${remainingMinutes} min remaining).`}
            </p>
          </div>

          {activeNextTopic && (
            <Link
              href={
                isLessonDone && nextLesson
                  ? (nextLesson.firstTopicSlug ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}` : `/lessons/${nextLesson.slug}`)
                  : `/lessons/${lessonSlug}/${activeNextTopic.slug}`
              }
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '8px',
                background: isLessonDone ? '#16a34a' : color,
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <span>
                {isLessonDone && nextLesson
                  ? `▶ Next Lesson ${String(nextLesson.id).padStart(2, '0')}: ${nextLesson.title}`
                  : completedCount === 0
                  ? '▶ Start Topic 01'
                  : `▶ Continue Topic ${String(nextTopicIndex + 1).padStart(2, '0')}`}
              </span>
              <span>➔</span>
            </Link>
          )}
        </div>

        {/* Segmented Stepper Progress Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, totalCount)}, 1fr)`, gap: '5px' }}>
          {topics.map((t, idx) => {
            const done = completedSlugs.includes(t.slug);
            const isNext = idx === nextTopicIndex;
            return (
              <Link
                key={t.slug}
                href={`/lessons/${lessonSlug}/${t.slug}`}
                title={`${idx + 1}. ${t.title} (${done ? 'Completed' : isNext ? 'Up Next' : 'Not started'})`}
                style={{
                  height: '8px',
                  borderRadius: '999px',
                  background: done ? '#16a34a' : isNext ? color : '#e2e8f0',
                  opacity: isNext && !done ? 0.55 : 1,
                  display: 'block',
                  transition: 'all 0.2s ease',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Topic Cards Grid + Final Lesson/Module Milestone Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
        {topics.map((topic, i) => {
          const isDone = completedSlugs.includes(topic.slug);
          const isUpNext = !isLessonDone && i === nextTopicIndex;

          return (
            <Link
              key={topic.slug}
              href={`/lessons/${lessonSlug}/${topic.slug}`}
              style={{
                background: isDone ? '#f8fef9' : '#ffffff',
                border: isUpNext
                  ? `2px solid ${color}`
                  : isDone
                  ? '1.5px solid #86efac'
                  : '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '18px 20px',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isUpNext
                  ? `0 4px 14px ${color}1f`
                  : '0 2px 4px rgba(0,0,0,0.02)',
              }}
              className="topic-card-hover"
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      color: isDone ? '#15803d' : color,
                      background: isDone ? '#dcfce7' : `${color}14`,
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}>
                      {isDone ? '✓ ' : ''}TOPIC {String(i + 1).padStart(2, '0')}
                    </span>
                    {isUpNext && (
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        color: '#ffffff',
                        background: color,
                        padding: '2px 7px',
                        borderRadius: '999px',
                        letterSpacing: '0.04em',
                      }}>
                        UP NEXT
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
                    ⏱️ ~{topic.durationMinutes} min
                  </span>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                  {topic.title}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                {isDone ? (
                  <span style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span>✓</span> Completed
                  </span>
                ) : (
                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span>{isUpNext ? '●' : '○'}</span> Slides · Quick check
                  </span>
                )}

                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: isDone ? '#15803d' : color,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <span>{isDone ? 'Review' : isUpNext ? 'Continue' : 'Open'}</span>
                  <span>➔</span>
                </span>
              </div>
            </Link>
          );
        })}

        {/* Final Milestone / Finish Line Card */}
        <div
          style={{
            background: isLessonDone
              ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
              : '#f8fafc',
            border: isLessonDone ? '2px solid #16a34a' : '1.5px dashed #cbd5e1',
            borderRadius: '12px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                color: isLessonDone ? '#ffffff' : '#475569',
                background: isLessonDone ? '#16a34a' : '#e2e8f0',
                padding: '3px 9px',
                borderRadius: '6px',
              }}>
                {isModuleDone ? `🏆 ${moduleShortLabel.toUpperCase()} DONE` : '🏁 FINISH LINE'}
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: isLessonDone ? '#15803d' : '#64748b' }}>
                {completedCount}/{totalCount} topics
              </span>
            </div>

            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', lineHeight: 1.35 }}>
              {isModuleDone
                ? `${moduleLabel} — Completed!`
                : isLessonDone
                ? `Lesson ${String(lessonId).padStart(2, '0')} Completed!`
                : `Complete Lesson ${String(lessonId).padStart(2, '0')} (${totalCount - completedCount} left)`}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#475569', margin: '0 0 10px 0', lineHeight: 1.45 }}>
              {isModuleDone
                ? `All ${moduleLessons.length} lessons in ${moduleShortLabel} are finished.`
                : isLessonDone
                ? `${moduleShortLabel} progress: ${modDoneLessons} of ${moduleLessons.length} lessons finished.`
                : `Reach the end of Topic ${String(totalCount).padStart(2, '0')} to unlock Lesson ${String(lessonId).padStart(2, '0')} completion.`}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: `1px solid ${isLessonDone ? '#bbf7d0' : '#e2e8f0'}` }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: isLessonDone ? '#15803d' : '#64748b' }}>
              {isLessonDone ? '✓ Ready for next step' : `🔒 ${pct}% complete`}
            </span>
            {nextLesson ? (
              <Link
                href={
                  isLessonDone && nextLesson.firstTopicSlug
                    ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}`
                    : `/lessons/${nextLesson.slug}`
                }
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: isLessonDone ? '#15803d' : color,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>Lesson {String(nextLesson.id).padStart(2, '0')}</span>
                <span>➔</span>
              </Link>
            ) : (
              <Link
                href="/progress"
                style={{ fontSize: '12px', fontWeight: 800, color: '#15803d', textDecoration: 'none' }}
              >
                My Progress ➔
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
