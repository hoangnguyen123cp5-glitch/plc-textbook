'use client';

import React from 'react';
import Link from 'next/link';
import { useProgress } from '@/hooks/useProgress';
import { IconChevronRight } from '@/components/ui/TechnicalIcons';
import ProgressMark from './ProgressMark';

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

const pad2 = (n: number) => String(n).padStart(2, '0');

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
    ? 'Start lesson'
    : `Continue at ${nextTopic.title.match(/^(\d+\.\d+)/)?.[1] || 'next topic'}`;

  if (isLessonDone && nextLesson) {
    ctaHref = nextLesson.firstTopicSlug
      ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}`
      : `/lessons/${nextLesson.slug}`;
    ctaText = `Next: Lesson ${pad2(nextLesson.id)}`;
  } else if (isLessonDone) {
    ctaHref = `/lessons/${lessonSlug}/${topics[0].slug}`;
    ctaText = 'Review from topic 1';
  }

  return (
    <div style={{
      background: '#f8fafc',
      border: `1.5px solid ${color}40`,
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
        <span style={{ fontSize: '12px', fontWeight: 700, color, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          {isLessonDone && <ProgressMark state="done" color={color} />}
          {isModuleDone
            ? `${moduleShortLabel} complete`
            : isLessonDone
            ? `Lesson ${pad2(lessonId)} complete`
            : moduleShortLabel}
        </span>
        <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', fontVariantNumeric: 'tabular-nums' }}>
          {completedCount}/{totalCount} topics
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', marginBottom: '10px' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          transition: 'width 0.3s ease',
        }} />
      </div>

      <div style={{ fontSize: '12.5px', color: '#334155', marginBottom: '14px', lineHeight: 1.5 }}>
        {isLessonDone
          ? `${moduleShortLabel}: ${modDoneLessons} of ${moduleLessons.length} lessons done.`
          : completedCount === 0
          ? 'Topics run in order as one slide deck.'
          : `Up next: ${nextTopic.title}`}
      </div>

      <Link
        href={ctaHref}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          background: color,
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '13.5px',
          padding: '11px 16px',
          borderRadius: '8px',
          textDecoration: 'none',
          transition: 'background 0.2s',
        }}
      >
        <span>{ctaText}</span>
        <IconChevronRight size={14} strokeWidth={2.5} />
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
        background: '#ffffff',
        border: '1.5px solid #e2e8f0',
        borderRadius: '14px',
        padding: '20px 22px',
        marginBottom: '18px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Lesson {pad2(lessonId)} topics
              </h2>
              <span style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: '999px',
                background: `${color}15`,
                color,
                fontVariantNumeric: 'tabular-nums',
              }}>
                {completedCount} of {totalCount} done
              </span>
              <span style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '3px 9px',
                borderRadius: '999px',
                background: '#f1f5f9',
                color: '#475569',
                border: '1px solid #e2e8f0',
              }}>
                {moduleShortLabel}: {modDoneLessons}/{moduleLessons.length} lessons
              </span>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', margin: 0 }}>
              {isLessonDone
                ? `All topics in ${lessonTitle} are done. ${
                    isModuleDone
                      ? `All lessons in ${moduleLabel} are done.`
                      : `${moduleLessons.length - modDoneLessons} lesson(s) left in ${moduleShortLabel}.`
                  }`
                : `${totalCount} topics in one slide deck, about ${remainingMinutes} min remaining.`}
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
                gap: '6px',
                padding: '10px 18px',
                borderRadius: '8px',
                background: color,
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              <span>
                {isLessonDone && nextLesson
                  ? `Lesson ${pad2(nextLesson.id)}: ${nextLesson.title}`
                  : completedCount === 0
                  ? 'Start topic 01'
                  : `Continue topic ${pad2(nextTopicIndex + 1)}`}
              </span>
              <IconChevronRight size={14} strokeWidth={2.5} />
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
                title={`${idx + 1}. ${t.title} (${done ? 'Done' : isNext ? 'Up next' : 'Not started'})`}
                style={{
                  height: '8px',
                  borderRadius: '999px',
                  background: done || isNext ? color : '#e2e8f0',
                  opacity: isNext && !done ? 0.45 : 1,
                  display: 'block',
                  transition: 'background 0.2s ease',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Topic Cards Grid + end-of-lesson card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
        {topics.map((topic, i) => {
          const isDone = completedSlugs.includes(topic.slug);
          const isUpNext = !isLessonDone && i === nextTopicIndex;

          return (
            <Link
              key={topic.slug}
              href={`/lessons/${lessonSlug}/${topic.slug}`}
              style={{
                background: '#ffffff',
                border: isUpNext ? `2px solid ${color}` : '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '18px 20px',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'border-color 0.2s',
              }}
              className="topic-card-hover"
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color,
                      background: `${color}14`,
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}>
                      Topic {pad2(i + 1)}
                    </span>
                    {isUpNext && (
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                        Up next
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 600 }}>
                    ~{topic.durationMinutes} min
                  </span>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                  {topic.title}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '11.5px', color: isDone ? color : '#64748b', fontWeight: isDone ? 700 : 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ProgressMark state={isDone ? 'done' : isUpNext ? 'current' : 'todo'} color={color} />
                  {isDone ? 'Done' : 'Slides and quick check'}
                </span>

                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                }}>
                  <span>{isDone ? 'Review' : isUpNext ? 'Continue' : 'Open'}</span>
                  <IconChevronRight size={13} strokeWidth={2.25} />
                </span>
              </div>
            </Link>
          );
        })}

        {/* End-of-lesson card */}
        <div
          style={{
            background: isLessonDone ? `${color}0a` : '#f8fafc',
            border: isLessonDone ? `1.5px solid ${color}55` : '1.5px dashed #cbd5e1',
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
                fontSize: '11.5px',
                fontWeight: 700,
                color: isLessonDone ? color : '#475569',
                background: isLessonDone ? `${color}14` : '#e2e8f0',
                padding: '3px 9px',
                borderRadius: '6px',
              }}>
                {isModuleDone ? 'Module complete' : isLessonDone ? 'Lesson complete' : 'End of lesson'}
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', fontVariantNumeric: 'tabular-nums' }}>
                {completedCount}/{totalCount} topics
              </span>
            </div>

            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0', lineHeight: 1.35 }}>
              {isModuleDone
                ? `${moduleLabel} complete`
                : isLessonDone
                ? `Lesson ${pad2(lessonId)} complete`
                : `${totalCount - completedCount} topic(s) left in Lesson ${pad2(lessonId)}`}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#475569', margin: '0 0 10px 0', lineHeight: 1.45 }}>
              {isModuleDone
                ? `All ${moduleLessons.length} lessons in ${moduleShortLabel} are done.`
                : isLessonDone
                ? `${moduleShortLabel}: ${modDoneLessons} of ${moduleLessons.length} lessons done.`
                : `The lesson counts as done once topic ${pad2(totalCount)} is finished.`}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {isLessonDone && <ProgressMark state="done" color={color} />}
              {isLessonDone ? 'All topics done' : `${pct}% done`}
            </span>
            <Link
              href={
                nextLesson
                  ? (isLessonDone && nextLesson.firstTopicSlug
                      ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}`
                      : `/lessons/${nextLesson.slug}`)
                  : '/progress'
              }
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
              }}
            >
              <span>{nextLesson ? `Lesson ${pad2(nextLesson.id)}` : 'My progress'}</span>
              <IconChevronRight size={13} strokeWidth={2.25} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
