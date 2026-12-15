'use client';

import React from 'react';
import Link from 'next/link';
import { COURSE_MODULES } from '@/lib/progress';
import { useProgress } from '@/hooks/useProgress';
import type { LessonMeta } from '@/types/lesson';
import { IconChevronRight } from '@/components/ui/TechnicalIcons';
import ProgressMark from './ProgressMark';

interface Props {
  lessons: LessonMeta[];
}

export default function CurriculumModulesList({ lessons }: Props) {
  const progress = useProgress();

  // Resume target: the unfinished lesson the student touched most recently (latest
  // lastVisited among lessons with some progress); if none has progress, the first
  // unfinished lesson in course order.
  type ResumeTarget = {
    moduleLabel: string;
    lesson: LessonMeta;
    topicSlug?: string;
    topicTitle?: string;
  };
  let resumeTarget: ResumeTarget | null = null;
  let firstUnfinished: ResumeTarget | null = null;
  let latestVisit = '';
  let totalCompletedTopicsAll = 0;

  for (const mod of COURSE_MODULES) {
    const modLessons = lessons.filter((l) => (mod.lessonIds as readonly number[]).includes(l.id));
    for (const lesson of modLessons) {
      const lp = progress.lessons[lesson.slug];
      const completedSlugs = lp?.completedTopics || [];
      const doneInLesson = lesson.topics.filter((t) => completedSlugs.includes(t.slug)).length;
      const isLessonDone = !!(lp?.completed || (lesson.totalTopics > 0 && doneInLesson >= lesson.totalTopics));
      totalCompletedTopicsAll += isLessonDone ? lesson.totalTopics : doneInLesson;
      if (!isLessonDone) {
        const nextTopic = lesson.topics.find((t) => !completedSlugs.includes(t.slug)) || lesson.topics[0];
        const target: ResumeTarget = {
          moduleLabel: mod.shortLabel,
          lesson,
          topicSlug: nextTopic?.slug,
          topicTitle: nextTopic?.title,
        };
        if (!firstUnfinished) firstUnfinished = target;
        const visited = lp?.lastVisited || '';
        if (doneInLesson > 0 && visited > latestVisit) {
          latestVisit = visited;
          resumeTarget = target;
        }
      }
    }
  }
  if (!resumeTarget) resumeTarget = firstUnfinished;

  const totalTopicsAll = lessons.reduce((s, l) => s + l.totalTopics, 0);

  return (
    <div>
      {/* Smart Continuous Resume Banner (shown once student starts learning) */}
      {totalCompletedTopicsAll > 0 && resumeTarget && (
        <div
          style={{
            marginBottom: '28px',
            padding: '18px 22px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px', fontVariantNumeric: 'tabular-nums' }}>
              Continue where you left off ({totalCompletedTopicsAll} of {totalTopicsAll} topics done)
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
              gap: '6px',
              padding: '10px 18px',
              borderRadius: '8px',
              background: '#1a3a6b',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <span>Resume</span>
            <IconChevronRight size={14} strokeWidth={2.5} />
          </Link>
        </div>
      )}

      {/* Modules */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {COURSE_MODULES.map((mod) => {
          const modLessons = lessons.filter((l) => (mod.lessonIds as readonly number[]).includes(l.id));
          const modTopics = modLessons.reduce((s, l) => s + l.totalTopics, 0);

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
                  background: mod.bg,
                  border: `1px solid ${mod.color}22`,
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
                      background: mod.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      flex: '1 1 200px',
                      fontWeight: 800,
                      fontSize: '14.5px',
                      color: mod.color,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {mod.label}
                  </span>

                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: '#ffffff',
                      color: mod.color,
                      border: `1px solid ${mod.color}30`,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {isModuleComplete && <ProgressMark state="done" color={mod.color} size={11} />}
                    {isModuleComplete
                      ? `Module complete (${modLessons.length}/${modLessons.length} lessons)`
                      : `${modDoneLessons}/${modLessons.length} lessons, ${modDoneTopics}/${modTopics} topics`}
                  </span>

                </div>

                {/* Module Progress Bar */}
                {modDoneTopics > 0 && (
                  <div style={{ height: '5px', background: '#ffffffaa', borderRadius: '999px', overflow: 'hidden', marginTop: '10px' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${modPct}%`,
                        background: mod.color,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Lessons in this module */}
              <div
                style={{
                  border: `1px solid ${mod.color}22`,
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
                          }}
                        >
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#a3a3a3',
                              minWidth: '22px',
                              display: 'inline-flex',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {isLessonDone ? <ProgressMark state="done" color={mod.color} /> : String(lesson.id).padStart(2, '0')}
                          </span>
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
                            </div>
                            <div style={{ fontSize: '12px', color: '#737373' }}>{lesson.description}</div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', flexShrink: 0 }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: mod.color }}>
                              {isLessonDone ? 'Done' : doneTopics > 0 ? `${doneTopics}/${lesson.totalTopics} done` : `${lesson.totalTopics} topics`}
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
                            stroke={mod.color}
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
                                      color: '#a3a3a3',
                                      minWidth: '16px',
                                      fontVariantNumeric: 'tabular-nums',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {String(ti + 1).padStart(2, '0')}
                                  </span>
                                  <ProgressMark
                                    state={tDone ? 'done' : isNextUp ? 'current' : 'todo'}
                                    color={mod.color}
                                    size={11}
                                  />
                                  <span
                                    style={{
                                      fontSize: '13px',
                                      color: isNextUp ? '#0f172a' : '#525252',
                                      fontWeight: isNextUp ? 700 : 400,
                                      flex: 1,
                                    }}
                                  >
                                    {topic.title}
                                  </span>
                                  <span style={{ fontSize: '11px', color: tDone ? mod.color : '#a3a3a3', fontWeight: tDone ? 700 : 400 }}>
                                    {tDone ? 'Done' : `${topic.durationMinutes}m`}
                                  </span>
                                </Link>
                              );
                            })}
                            {lesson.topics.length > 5 && (
                              <Link
                                href={`/lessons/${lesson.slug}`}
                                style={{ fontSize: '12px', color: mod.color, fontWeight: 600, padding: '5px 8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                              >
                                {lesson.topics.length - 5} more topics
                                <IconChevronRight size={12} strokeWidth={2.25} />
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
