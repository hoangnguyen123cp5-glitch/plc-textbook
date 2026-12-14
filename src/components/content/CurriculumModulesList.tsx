'use client';

import React from 'react';
import Link from 'next/link';
import { COURSE_MODULES } from '@/lib/progress';
import { useProgress } from '@/hooks/useProgress';
import type { LessonMeta } from '@/types/lesson';

interface Props {
  lessons: LessonMeta[];
}

export default function CurriculumModulesList({ lessons }: Props) {
  const progress = useProgress();

  // Find the first incomplete topic across the curriculum for 1-click continuous resume
  let resumeTarget: {
    moduleLabel: string;
    lesson: LessonMeta;
    topicSlug?: string;
    topicTitle?: string;
  } | null = null;
  let totalCompletedTopicsAll = 0;

  for (const mod of COURSE_MODULES) {
    const modLessons = lessons.filter((l) => (mod.lessonIds as readonly number[]).includes(l.id));
    for (const lesson of modLessons) {
      const lp = progress.lessons[lesson.slug];
      const completedSlugs = lp?.completedTopics || [];
      const doneInLesson = lesson.topics.filter((t) => completedSlugs.includes(t.slug)).length;
      const isLessonDone = !!(lp?.completed || (lesson.totalTopics > 0 && doneInLesson >= lesson.totalTopics));
      totalCompletedTopicsAll += isLessonDone ? lesson.totalTopics : doneInLesson;
      if (!isLessonDone && !resumeTarget) {
        const nextTopic = lesson.topics.find((t) => !completedSlugs.includes(t.slug)) || lesson.topics[0];
        resumeTarget = {
          moduleLabel: mod.shortLabel,
          lesson,
          topicSlug: nextTopic?.slug,
          topicTitle: nextTopic?.title,
        };
      }
    }
  }

  const totalTopicsAll = lessons.reduce((s, l) => s + l.totalTopics, 0);

  return (
    <div>
      {/* Smart Continuous Resume Banner (shown once student starts learning) */}
      {totalCompletedTopicsAll > 0 && resumeTarget && (
        <div
          style={{
            marginBottom: '28px',
            padding: '18px 22px',
            background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 100%)',
            border: '1.5px solid #bfdbfe',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#1a3a6b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
              Continue Where You Left Off · {totalCompletedTopicsAll}/{totalTopicsAll} Topics Completed
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
              {resumeTarget.moduleLabel} · Lesson {String(resumeTarget.lesson.id).padStart(2, '0')}: {resumeTarget.topicTitle || resumeTarget.lesson.title}
            </div>
          </div>
          <Link
            href={
              resumeTarget.topicSlug
                ? `/lessons/${resumeTarget.lesson.slug}/${resumeTarget.topicSlug}`
                : `/lessons/${resumeTarget.lesson.slug}`
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '8px',
              background: '#1a3a6b',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <span>▶ Resume Continuous Lesson</span>
            <span>➔</span>
          </Link>
        </div>
      )}

      {/* Modules */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {COURSE_MODULES.map((mod) => {
          const modLessons = lessons.filter((l) => (mod.lessonIds as readonly number[]).includes(l.id));
          const modTopics = modLessons.reduce((s, l) => s + l.totalTopics, 0);
          const modMins = modLessons.reduce((s, l) => s + l.durationMinutes, 0);

          let modDoneTopics = 0;
          let modDoneLessons = 0;
          for (const l of modLessons) {
            const lp = progress.lessons[l.slug];
            const cSlugs = lp?.completedTopics || [];
            const dCount = l.topics.filter((t) => cSlugs.includes(t.slug)).length;
            const lDone = !!(lp?.completed || (l.totalTopics > 0 && dCount >= l.totalTopics));
            modDoneTopics += lDone ? l.totalTopics : dCount;
            if (lDone) modDoneLessons += 1;
          }

          const isModuleComplete = modLessons.length > 0 && modDoneLessons >= modLessons.length;
          const modPct = modTopics > 0 ? Math.round((modDoneTopics / modTopics) * 100) : 0;

          return (
            <div key={mod.label}>
              {/* Module header */}
              <div
                style={{
                  padding: '14px 20px',
                  background: isModuleComplete ? '#f0fdf4' : mod.bg,
                  border: `1px solid ${isModuleComplete ? '#86efac' : `${mod.color}22`}`,
                  borderRadius: '10px 10px 0 0',
                  borderBottom: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      width: 4,
                      height: 20,
                      borderRadius: 99,
                      background: isModuleComplete ? '#16a34a' : mod.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      flex: '1 1 200px',
                      fontWeight: 800,
                      fontSize: '14.5px',
                      color: isModuleComplete ? '#15803d' : mod.color,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {mod.label}
                  </span>

                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 800,
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: isModuleComplete ? '#16a34a' : '#ffffff',
                      color: isModuleComplete ? '#ffffff' : mod.color,
                      border: isModuleComplete ? 'none' : `1px solid ${mod.color}30`,
                    }}
                  >
                    {isModuleComplete
                      ? `🏆 Module Completed (${modLessons.length}/${modLessons.length})`
                      : `${modDoneLessons}/${modLessons.length} lessons · ${modDoneTopics}/${modTopics} topics (${modPct}%)`}
                  </span>

                  <span style={{ fontSize: '12px', color: `${mod.color}aa`, fontWeight: 600 }}>
                    ~{Math.max(1, Math.round(modMins / 60))}h
                  </span>
                </div>

                {/* Module Progress Bar */}
                {modDoneTopics > 0 && (
                  <div style={{ height: '5px', background: '#ffffffaa', borderRadius: '999px', overflow: 'hidden', marginTop: '10px' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${modPct}%`,
                        background: isModuleComplete ? '#16a34a' : mod.color,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Lessons in this module */}
              <div
                style={{
                  border: `1px solid ${isModuleComplete ? '#86efac' : `${mod.color}22`}`,
                  borderRadius: '0 0 10px 10px',
                  overflow: 'hidden',
                }}
              >
                {modLessons.map((lesson, li) => {
                  const lp = progress.lessons[lesson.slug];
                  const completedSlugs = lp?.completedTopics || [];
                  const doneTopics = lesson.topics.filter((t) => completedSlugs.includes(t.slug)).length;
                  const isLessonDone = !!(lp?.completed || (lesson.totalTopics > 0 && doneTopics >= lesson.totalTopics));
                  const nextTopic = lesson.topics.find((t) => !completedSlugs.includes(t.slug)) || lesson.topics[0];

                  return (
                    <div
                      key={lesson.id}
                      style={{ borderBottom: li === modLessons.length - 1 ? 'none' : '1px solid #f0f0f0' }}
                    >
                      {/* Lesson row */}
                      <Link href={`/lessons/${lesson.slug}`} style={{ textDecoration: 'none' }}>
                        <div
                          className="lesson-row"
                          style={{
                            padding: '14px 20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            background: isLessonDone ? '#f8fef9' : undefined,
                          }}
                        >
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 800,
                              color: isLessonDone ? '#16a34a' : '#d4d4d4',
                              minWidth: '22px',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {isLessonDone ? '✓' : String(lesson.id).padStart(2, '0')}
                          </span>
                          <span style={{ fontSize: '20px', lineHeight: 1, flexShrink: 0 }}>{lesson.icon}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: '14px',
                                color: '#0a0a0a',
                                letterSpacing: '-0.01em',
                                marginBottom: '2px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <span>{lesson.title}</span>
                              {isLessonDone && (
                                <span
                                  style={{
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    color: '#15803d',
                                    background: '#dcfce7',
                                    padding: '2px 7px',
                                    borderRadius: '999px',
                                  }}
                                >
                                  ✓ Completed
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '12px', color: '#737373' }}>{lesson.description}</div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', flexShrink: 0 }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: isLessonDone ? '#15803d' : mod.color }}>
                              {doneTopics > 0 ? `${doneTopics}/${lesson.totalTopics} done` : `${lesson.totalTopics} topics`}
                            </span>
                            <span style={{ fontSize: '11px', color: '#a3a3a3' }}>
                              {lesson.durationMinutes} min · {lesson.lab}
                            </span>
                          </div>
                          <svg
                            width="14"
                            height="14"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke={isLessonDone ? '#16a34a' : mod.color}
                            style={{ flexShrink: 0, opacity: 0.7 }}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </Link>

                      {/* Topic list preview */}
                      {lesson.topics.length > 0 && (
                        <div style={{ background: '#fafafa', borderTop: '1px solid #f0f0f0', padding: '8px 20px 10px 60px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            {lesson.topics.slice(0, 5).map((topic, ti) => {
                              const tDone = completedSlugs.includes(topic.slug);
                              const isNextUp = !isLessonDone && nextTopic?.slug === topic.slug;
                              return (
                                <Link
                                  key={topic.slug}
                                  href={`/lessons/${lesson.slug}/${topic.slug}`}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    textDecoration: 'none',
                                    transition: 'background 0.12s',
                                  }}
                                  className="topic-link"
                                >
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      color: tDone ? '#16a34a' : '#d4d4d4',
                                      minWidth: '16px',
                                      fontVariantNumeric: 'tabular-nums',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {tDone ? '✓' : String(ti + 1).padStart(2, '0')}
                                  </span>
                                  {tDone ? (
                                    <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 800, width: '12px', textAlign: 'center' }}>
                                      ●
                                    </span>
                                  ) : (
                                    <svg
                                      width="11"
                                      height="11"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke={mod.color}
                                      style={{ flexShrink: 0, opacity: isNextUp ? 1 : 0.6 }}
                                    >
                                      <circle cx="12" cy="12" r="9" strokeWidth={2} />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 8l6 4-6 4V8z" />
                                    </svg>
                                  )}
                                  <span
                                    style={{
                                      fontSize: '13px',
                                      color: tDone ? '#15803d' : isNextUp ? '#0f172a' : '#525252',
                                      fontWeight: isNextUp ? 700 : 400,
                                      flex: 1,
                                    }}
                                  >
                                    {topic.title}
                                  </span>
                                  <span style={{ fontSize: '11px', color: tDone ? '#16a34a' : '#c4c4c4', fontWeight: tDone ? 700 : 400 }}>
                                    {tDone ? 'Done' : `${topic.durationMinutes}m`}
                                  </span>
                                </Link>
                              );
                            })}
                            {lesson.topics.length > 5 && (
                              <Link
                                href={`/lessons/${lesson.slug}`}
                                style={{ fontSize: '12px', color: mod.color, fontWeight: 600, padding: '5px 8px', textDecoration: 'none' }}
                              >
                                + {lesson.topics.length - 5} more topics →
                              </Link>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
