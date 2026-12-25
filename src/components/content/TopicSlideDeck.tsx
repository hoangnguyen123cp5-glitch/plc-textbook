'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { markTopicComplete } from '@/lib/progress';
import { LAST_LESSON_SLUG, recordQuickCheckPassed, useIndustryAccess } from '@/lib/industryAccess';
import { useProgress } from '@/hooks/useProgress';
import { useRouter } from 'next/navigation';
import { asset } from '@/lib/asset';
import type { TopicContent, LessonContentFile, TopicFigure } from '@/types/content';
import { getTopic } from '@/content';
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconList,
  IconMaximize2,
  IconMinimize2,
  IconX,
} from '@/components/ui/TechnicalIcons';

import FitToArea from './FitToArea';
import ProgressMark from './ProgressMark';
import RotateHint from './RotateHint';
import TopicVideoGroup from './TopicVideoGroup';
import { getTopicVideos, type TopicVideo } from '@/data/topic-videos';
const ROTATE_HINT_KEY = 'plc-rotate-hint-hidden';

export interface DeckSlide {
  id: string;
  category: string;
  title: string;
  kind: 'concept' | 'diagram' | 'practice' | 'caseStudy' | 'simulator' | 'quiz' | 'video' | 'milestone';
  points?: string[];
  figure?: TopicFigure;
  explain?: string;
  quizIndex?: number;
  quizIndices?: number[];
  steps?: string[];
  videos?: TopicVideo[];
}

interface Props {
  lessonId?: number;
  lessonSlug: string;
  lessonTitle: string;
  courseCode: string;
  color?: string;
  currentTopicSlug: string;
  topicContent: TopicContent;
  lessonFile?: LessonContentFile;
  topics: { slug: string; title: string; number?: string }[];
  currentIndex: number;
  simulatorNode?: React.ReactNode;
  moduleInfo?: {
    id: number;
    label: string;
    shortLabel: string;
    lessons: { id: number; slug: string; title: string; totalTopics: number; firstTopicSlug?: string }[];
  };
  nextLesson?: { id: number; slug: string; title: string; firstTopicSlug?: string };
}

export default function TopicSlideDeck({
  lessonId,
  lessonSlug,
  lessonTitle,
  courseCode,
  color = '#0072BD',
  currentTopicSlug,
  topicContent,
  lessonFile,
  topics,
  currentIndex,
  simulatorNode,
  moduleInfo,
  nextLesson,
}: Props) {
  const router = useRouter();
  const slideRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [deckMode, setDeckMode] = useState<'topic' | 'chapter'>('topic');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ── XÂY DỰNG DANH SÁCH SLIDE ĐỘNG TỪ DỮ LIỆU THỰC ──
  const topicSlides: DeckSlide[] = useMemo(() => {
    const list: DeckSlide[] = [];

    // 1. Nếu topic có slides[] (từ GĐ1b), dùng trực tiếp
    if (topicContent.slides && topicContent.slides.length > 0) {
      topicContent.slides.forEach((sl, idx) => {
        if (sl.kind === 'concept') {
          list.push({
            id: `concept-${idx}`,
            category: 'CORE CONCEPT',
            title: sl.title,
            kind: 'concept',
            points: sl.points,
            figure: sl.figure,
            explain: sl.explain,
          });
        } else if (sl.kind === 'diagram') {
          list.push({
            id: `diagram-${idx}`,
            category: 'DIAGRAM',
            title: sl.title,
            kind: 'diagram',
            figure: sl.figure,
            explain: sl.explain,
          });
        } else if (sl.kind === 'practice') {
          list.push({
            id: `practice-${idx}`,
            category: 'PRACTICE',
            title: sl.title,
            kind: 'practice',
            steps: sl.steps,
            explain: sl.explain,
          });
        } else if (sl.kind === 'quiz') {
          const prev = list[list.length - 1];
          if (prev && prev.kind === 'quiz') {
            const nextIndices = [...(prev.quizIndices || (prev.quizIndex !== undefined ? [prev.quizIndex] : [])), sl.questionIndex];
            prev.quizIndices = nextIndices;
            prev.title = `Quick Check (${nextIndices.length} questions)`;
          } else {
            list.push({
              id: `quiz-${idx}`,
              category: 'QUICK CHECK',
              title: sl.title || 'Quick Check',
              kind: 'quiz',
              quizIndex: sl.questionIndex,
              quizIndices: [sl.questionIndex],
            });
          }
        }
      });
    } else {
      // 2. Tự động dựng từ body nếu chưa có slides[]
      (topicContent.body || []).forEach((sec, idx) => {
        const fig = topicContent.figures && topicContent.figures[idx];
        list.push({
          id: `concept-${idx}`,
          category: 'CORE CONCEPT',
          title: (sec.heading || topicContent.title).replace(/^\d+\.\d+\s*/, ''),
          kind: 'concept',
          points: sec.keyPoints,
          figure: fig,
          explain: sec.text,
        });
      });

      // Figure dư không gắn vào body
      if (topicContent.figures && topicContent.figures.length > (topicContent.body?.length || 0)) {
        for (let i = topicContent.body?.length || 0; i < topicContent.figures.length; i++) {
          const fig = topicContent.figures[i];
          list.push({
            id: `diagram-${i}`,
            category: 'SYSTEM DIAGRAM',
            title: fig.caption,
            kind: 'diagram',
            figure: fig,
          });
        }
      }

      // Gộp các câu hỏi của chuyên đề vào 1 slide Quick Check gọn gàng
      const qAll = topicContent.quiz || [];
      if (qAll.length > 0) {
        list.push({
          id: 'quiz-all',
          category: 'QUICK CHECK',
          title: qAll.length > 1 ? `Quick Check (${qAll.length} questions)` : 'Quick Check',
          kind: 'quiz',
          quizIndex: 0,
          quizIndices: qAll.map((_, qIdx) => qIdx),
        });
      }
    }

    // Video ngắn của chuyên đề: chèn từ cuối lên để vị trí của video trước không bị lệch
    [...getTopicVideos(lessonSlug, currentTopicSlug)]
      .sort((a, b) => b.afterSlide - a.afterSlide)
      .forEach((group) => {
        list.splice(group.afterSlide, 0, {
          id: `video-${group.videos[0].id}`,
          category: 'VIDEO',
          title: group.videos.length > 1 ? group.title : group.videos[0].title,
          kind: 'video',
          videos: group.videos,
        });
      });

    // 3. Slide Case Study (nếu có dữ liệu thực)
    if (topicContent.caseStudy) {
      list.push({
        id: 'case-study',
        category: 'CASE STUDY',
        title: topicContent.caseStudy.title,
        kind: 'caseStudy',
        explain: topicContent.caseStudy.context,
      });
    }

    // 4. Slide Simulator (nếu có component mô phỏng)
    if (simulatorNode) {
      list.push({
        id: 'simulator',
        category: 'INTERACTIVE SIMULATION',
        title: `Simulation: ${topicContent.title}`,
        kind: 'simulator',
      });
    }

    // 5. Cột mốc hoàn thành bài học / Module ở cuối chuyên đề cuối cùng
    if (currentIndex === topics.length - 1) {
      list.push({
        id: 'lesson-milestone',
        category: 'LESSON & MODULE MILESTONE',
        title: `Completed: ${lessonTitle}`,
        kind: 'milestone',
      });
    }

    return list;
  }, [topicContent, simulatorNode, currentIndex, topics.length, lessonTitle, lessonSlug, currentTopicSlug]);

  // Danh sách chuyên đề cho Chế độ Toàn chương
  const chapterTopics = useMemo(() => {
    if (!lessonFile) return [];
    return lessonFile.topicOrder.map(slug => getTopic(lessonSlug, slug)).filter(Boolean) as TopicContent[];
  }, [lessonFile, lessonSlug]);

  const totalChapterSlides = chapterTopics.length + 1; // Slide 0: Overview + N topic slides
  const currentTotalSlides = deckMode === 'topic' ? topicSlides.length : totalChapterSlides;

  // Quiz state cho slide Quick Check (chấm 1-chạm gọn gàng, hỗ trợ nhiều câu trong 1 slide)
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [activeQuizPos, setActiveQuizPos] = useState(0);

  // Giữ currentSlide trong giới hạn khi đổi topic: reset ngay trong render
  // (mẫu "điều chỉnh state khi prop đổi") thay vì setState trong useEffect.
  const slideResetKey = `${currentTopicSlug}|${deckMode}`;
  const [prevSlideResetKey, setPrevSlideResetKey] = useState(slideResetKey);
  if (prevSlideResetKey !== slideResetKey) {
    setPrevSlideResetKey(slideResetKey);
    setCurrentSlide(0);
    setActiveQuizPos(0);
    setQuizAnswers({});
  }

  // ── XỬ LÝ PHÍM TẮT & TOÀN MÀN HÌNH ──
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      slideRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
    setControlsVisible(true);
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      setControlsVisible(true);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handlePrev = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    } else if (deckMode === 'topic' && currentIndex > 0) {
      router.push(`/lessons/${lessonSlug}/${topics[currentIndex - 1].slug}`);
    }
  }, [currentSlide, deckMode, currentIndex, lessonSlug, topics, router]);

  const progress = useProgress();
  const completedTopics = progress.lessons[lessonSlug]?.completedTopics || [];
  const completedCount = topics.filter((t) => completedTopics.includes(t.slug)).length;
  const isLessonComplete = topics.length > 0 && completedCount >= topics.length;

  const handleNext = useCallback(() => {
    if (currentSlide < currentTotalSlides - 1) {
      setCurrentSlide(prev => prev + 1);
    } else if (deckMode === 'topic' && currentIndex < topics.length - 1) {
      markTopicComplete(lessonSlug, currentTopicSlug, topics.length);
      router.push(`/lessons/${lessonSlug}/${topics[currentIndex + 1].slug}`);
    } else if (deckMode === 'topic' && currentIndex === topics.length - 1) {
      markTopicComplete(lessonSlug, currentTopicSlug, topics.length);
      if (nextLesson) {
        const nextHref = nextLesson.firstTopicSlug
          ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}`
          : `/lessons/${nextLesson.slug}`;
        router.push(nextHref);
      } else {
        router.push(`/lessons/${lessonSlug}`);
      }
    }
  }, [currentSlide, currentTotalSlides, deckMode, currentIndex, topics, lessonSlug, currentTopicSlug, nextLesson, router]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || target?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' && ['BUTTON', 'A', 'SUMMARY'].includes(target?.tagName)) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentSlide(currentTotalSlides - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
        setZoomImage(null);
        setNotesOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, currentTotalSlides, toggleFullscreen]);

  // Tự động ẩn thanh điều khiển khi fullscreen
  const showControlsTemporarily = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (isFullscreen) {
      hideTimerRef.current = setTimeout(() => {
        setControlsVisible(false);
      }, 3500);
    }
  }, [isFullscreen]);

  // Khi vào fullscreen: hẹn giờ ẩn thanh điều khiển. Ngoài fullscreen thanh luôn hiện
  // (xem `showControls` bên dưới), nên không cần setState đồng bộ trong effect.
  useEffect(() => {
    if (!isFullscreen) return;
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3500);
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isFullscreen]);
  const showControls = !isFullscreen || controlsVisible;

  const lastContentSlideIdx =
    topicSlides[topicSlides.length - 1]?.kind === 'milestone'
      ? Math.max(0, topicSlides.length - 2)
      : topicSlides.length - 1;

  // Reaching the last content slide of a topic records it as completed in this browser.
  useEffect(() => {
    if (deckMode === 'topic' && topicSlides.length > 0 && currentSlide >= lastContentSlideIdx) {
      markTopicComplete(lessonSlug, currentTopicSlug, topics.length);
    }
  }, [deckMode, currentSlide, lastContentSlideIdx, topicSlides.length, lessonSlug, currentTopicSlug, topics.length]);

  // Correct answers to every Quick Check of the last lesson open the chapter after the course.
  const quiz = topicContent?.quiz;
  const quizPassed = !!quiz?.length && quiz.every((q, i) => quizAnswers[i] === q.answer);
  useEffect(() => {
    if (quizPassed) recordQuickCheckPassed(lessonSlug, currentTopicSlug);
  }, [quizPassed, lessonSlug, currentTopicSlug]);
  const industry = useIndustryAccess();

  const activeSlide = topicSlides[currentSlide];

  // Scroll the stepper (not the page) so the active pill is visible on narrow screens.
  const stepperRef = useRef<HTMLDivElement>(null);
  const activeKind = activeSlide?.kind;
  useEffect(() => {
    const box = stepperRef.current;
    const pill = box?.querySelector<HTMLElement>('[data-active="true"]');
    if (!box || !pill) return;
    box.scrollLeft = pill.offsetLeft - (box.clientWidth - pill.offsetWidth) / 2;
  }, [currentIndex, activeKind]);

  // Fit the deck to the space under the site header, and switch to a stacked layout on narrow screens.
  // A phone held sideways is too short for the page header plus toolbars, so there the slide
  // covers the whole screen and is scaled down to `landscapeZoom` (0 = not in this mode).
  const [fit, setFit] = useState({ top: 64, narrow: false, wide: true, landscapeZoom: 0, rotateHint: false });
  useEffect(() => {
    let id = 0;
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Touch screens only: a short browser window on a computer keeps the normal page.
      const touch = window.matchMedia('(pointer: coarse)').matches;
      const landscapeZoom = touch && h <= 500 && w > h ? Math.min(1, Math.max(0.55, Math.round(((h - 48) / 470) * 100) / 100)) : 0;
      const el = slideRef.current;
      // While the slide covers the screen its own offset is 0: keep the old one, then measure again.
      const covering = !!el && getComputedStyle(el).position === 'fixed';
      const measuredTop = el && !covering ? Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY)) : null;
      const narrow = !landscapeZoom && w < 760;
      const wide = w >= 1240;
      let hidden = false;
      try { hidden = window.localStorage.getItem(ROTATE_HINT_KEY) === '1'; } catch { /* storage blocked */ }
      const rotateHint = !hidden && narrow && h > w && touch;
      setFit(f => {
        const top = measuredTop ?? f.top;
        return f.top === top && f.narrow === narrow && f.wide === wide && f.landscapeZoom === landscapeZoom && f.rotateHint === rotateHint
          ? f
          : { top, narrow, wide, landscapeZoom, rotateHint };
      });
      if (covering && !landscapeZoom) id = window.requestAnimationFrame(measure);
    };
    id = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => { window.cancelAnimationFrame(id); window.removeEventListener('resize', measure); };
  }, []);
  const hideRotateHint = () => {
    try { window.localStorage.setItem(ROTATE_HINT_KEY, '1'); } catch { /* storage blocked */ }
    setFit(f => ({ ...f, rotateHint: false }));
  };
  const landscape = fit.landscapeZoom > 0;
  const landscapeKind = landscape && deckMode === 'topic' ? topicSlides[currentSlide]?.kind : undefined;
  // Simulations are already scaled by FitToArea, and Safari shrinks container units twice inside
  // a zoomed box, which made videos too small. Both keep their natural scale.
  const compactVideo = landscapeKind === 'video';
  const slideZoom = landscape && !compactVideo && landscapeKind !== 'simulator' ? fit.landscapeZoom : 1;
  const narrow = fit.narrow;

  // Topic mode on wide screens (>= 1240px, enough for the 9-topic Lesson 1): the stepper replaces the breadcrumb inside the toolbar
  // (module chip = course/lesson, current pill = topic title), so there is one bar, not two.
  // Narrower screens keep the stepper on its own row, where it has room.
  const inlineStepper = deckMode === 'topic' && topics.length > 0 && fit.wide;
  const stepperPills = (
          <div ref={stepperRef} style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            flex: 1,
            minWidth: 0,
            padding: '2px 0',
          }}>
            {moduleInfo && !narrow && (
              <Link
                href={`/lessons/${lessonSlug}`}
                title={`${courseCode} · ${lessonTitle} — back to lesson overview`}
                style={{
                  fontSize: '10.5px',
                  fontWeight: 800,
                  color: color,
                  background: `${color}12`,
                  border: `1px solid ${color}30`,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  marginRight: '4px',
                }}
              >
                {moduleInfo.shortLabel}{lessonId ? ` · L${String(lessonId).padStart(2, '0')}` : ''}
              </Link>
            )}

            {topics.map((t, idx) => {
              const isCurr = idx === currentIndex && activeSlide?.kind !== 'milestone';
              const isDone = completedTopics.includes(t.slug);
              const numMatch = t.title.match(/^(\d+\.\d+)/);
              const shortNum = numMatch ? numMatch[1] : `${idx + 1}`;
              const cleanTitle = t.title.replace(/^\d+\.\d+\s*/, '');

              return (
                <React.Fragment key={t.slug}>
                  {idx > 0 && (
                    <span style={{
                      width: '6px',
                      height: '2px',
                      background: isDone ? `${color}66` : '#e2e8f0',
                      flexShrink: 0,
                    }} />
                  )}
                  <button
                    data-active={isCurr ? 'true' : undefined}
                    onClick={() => {
                      if (idx === currentIndex) {
                        setCurrentSlide(0);
                      } else {
                        router.push(`/lessons/${lessonSlug}/${t.slug}`);
                      }
                    }}
                    title={t.title}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: isCurr ? '3px 10px' : '3px 7px',
                      borderRadius: '999px',
                      border: isCurr
                        ? `1.5px solid ${color}`
                        : isDone
                        ? `1px solid ${color}55`
                        : '1px solid #cbd5e1',
                      background: isCurr
                        ? color
                        : isDone
                        ? `${color}10`
                        : '#f8fafc',
                      color: isCurr
                        ? '#ffffff'
                        : isDone
                        ? color
                        : '#64748b',
                      fontSize: '11.5px',
                      fontWeight: isCurr || isDone ? 700 : 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {(isDone || isCurr) && (
                      <ProgressMark state={isCurr ? 'current' : 'done'} color={isCurr ? '#ffffff' : color} size={10} />
                    )}
                    <span>{shortNum}</span>
                    {isCurr && !narrow && (
                      <span style={{ maxWidth: inlineStepper ? '130px' : '170px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {cleanTitle}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}

            {/* Final Milestone Pill */}
            <span style={{ width: '6px', height: '2px', background: isLessonComplete ? `${color}66` : '#e2e8f0', flexShrink: 0 }} />
            <button
              onClick={() => {
                if (currentIndex === topics.length - 1) {
                  setCurrentSlide(topicSlides.length - 1);
                } else {
                  router.push(`/lessons/${lessonSlug}`);
                }
              }}
              title="End of lesson"
              data-active={activeSlide?.kind === 'milestone' ? 'true' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: '999px',
                border: activeSlide?.kind === 'milestone'
                  ? `1.5px solid ${color}`
                  : isLessonComplete
                  ? `1px solid ${color}55`
                  : '1px dashed #cbd5e1',
                background: activeSlide?.kind === 'milestone' ? color : isLessonComplete ? `${color}10` : '#f8fafc',
                color: activeSlide?.kind === 'milestone' ? '#ffffff' : isLessonComplete ? color : '#94a3b8',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {isLessonComplete && (
                <ProgressMark state="done" color={activeSlide?.kind === 'milestone' ? '#ffffff' : color} size={10} />
              )}
              <span>
                {narrow
                  ? `${completedCount}/${topics.length}`
                  : isLessonComplete
                  ? 'Lesson done'
                  : inlineStepper
                  ? `End: ${completedCount}/${topics.length}`
                  : 'End'}
              </span>
            </button>
          </div>
  );

  return (
    <div
      ref={slideRef}
      onMouseMove={showControlsTemporarily}
      style={{
        width: '100%',
        height: landscape ? '100dvh' : isFullscreen ? '100vh' : `calc(100dvh - ${fit.top}px)`,
        minHeight: landscape ? 0 : narrow ? '480px' : '560px',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        position: landscape ? 'fixed' : 'relative',
        inset: landscape ? 0 : undefined,
        zIndex: landscape ? 60 : undefined,
        overflow: 'hidden',
        fontFamily: 'Be Vietnam Pro, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* ── 1. THANH CÔNG CỤ TRÊN (ENGINEERING TOOLBAR) ── */}
      <div style={{
        height: '46px',
        borderBottom: '1px solid #cbd5e1',
        background: '#f8fafc',
        display: landscape ? 'none' : 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: narrow ? '0 8px' : '0 18px',
        gap: '8px',
        fontSize: '13px',
        color: '#334155',
        flexShrink: 0,
        zIndex: 20,
      }}>
        {inlineStepper ? stepperPills : !narrow && deckMode === 'topic' && topics.length > 0 ? (
          // Stepper sits on its own row below, and it already names the module, lesson and topic.
          <div style={{ flex: 1 }} />
        ) : (
        <div style={{ display: narrow ? 'none' : 'flex', alignItems: 'center', gap: '12px', minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: 'Consolas, monospace', fontWeight: 700, color: '#0072BD', fontSize: '12px' }}>
            {courseCode}
          </span>
          <span style={{ color: '#94a3b8' }}>/</span>
          <span style={{ fontWeight: 600, color: '#0f172a' }}>
            {lessonTitle}
          </span>
          <span style={{ color: '#94a3b8' }}>—</span>
          <span style={{ color: '#475569' }}>
            {deckMode === 'topic' ? topicContent.title : 'Lesson overview'}
          </span>
        </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: narrow ? '5px' : '8px', flexShrink: 0, marginLeft: narrow ? 'auto' : undefined, marginRight: narrow ? 'auto' : undefined }}>
          {/* Chuyển chế độ: Chuyên đề / Toàn chương */}
          <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: '4px', padding: '2px', gap: '2px' }}>
            <button
              onClick={() => { setDeckMode('topic'); setCurrentSlide(0); }}
              style={{
                padding: '4px 10px',
                borderRadius: '3px',
                border: 'none',
                background: deckMode === 'topic' ? '#ffffff' : 'transparent',
                color: deckMode === 'topic' ? '#0072BD' : '#64748b',
                fontWeight: deckMode === 'topic' ? 700 : 500,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {narrow ? 'Topic' : inlineStepper ? `Topic (${topicSlides.length})` : `Topic (${topicSlides.length} slides)`}
            </button>
            <button
              onClick={() => { setDeckMode('chapter'); setCurrentSlide(0); }}
              style={{
                padding: '4px 10px',
                borderRadius: '3px',
                border: 'none',
                background: deckMode === 'chapter' ? '#ffffff' : 'transparent',
                color: deckMode === 'chapter' ? '#0072BD' : '#64748b',
                fontWeight: deckMode === 'chapter' ? 700 : 500,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {narrow ? 'Lesson' : inlineStepper ? `Lesson (${totalChapterSlides})` : `Lesson (${totalChapterSlides} slides)`}
            </button>
          </div>

          <button
            onClick={() => setNotesOpen(prev => !prev)}
            style={{
              padding: '4px 10px',
              borderRadius: '3px',
              border: '1px solid #cbd5e1',
              background: notesOpen ? '#eff6ff' : '#ffffff',
              color: notesOpen ? '#0072BD' : '#475569',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            title="Show or hide speaker notes (N)"
          >
            {narrow || inlineStepper ? 'Notes' : 'Notes (N)'}
          </button>

          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '3px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <IconList size={14} />
            Contents
          </button>

          <button
            onClick={toggleFullscreen}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '3px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              cursor: 'pointer',
            }}
            title={isFullscreen ? 'Exit full screen' : 'Full screen (F)'}
          >
            {isFullscreen ? <IconMinimize2 size={14} /> : <IconMaximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* ── 1B. Hàng lộ trình riêng chỉ dùng trên màn hình hẹp; màn rộng thì stepper nằm ngay trong thanh công cụ ── */}
      {deckMode === 'topic' && topics.length > 0 && !inlineStepper && !landscape && (
        <div style={{
          minHeight: '38px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: narrow ? '4px 8px' : '4px 18px',
          gap: '10px',
          flexShrink: 0,
          zIndex: 19,
        }}>
          {stepperPills}

          {/* Right Live Completion Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11.5px',
            fontWeight: 700,
            color: isLessonComplete ? color : '#334155',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            padding: '3px 10px',
            borderRadius: '999px',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}>
            {isLessonComplete && <ProgressMark state="done" color={color} size={11} />}
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              {completedCount}/{topics.length}{narrow ? '' : ' done'}
            </span>
          </div>
        </div>
      )}

      {fit.rotateHint && <RotateHint color={color} onClose={hideRotateHint} />}

      {/* ── 2. KHÔNG GIAN NỘI DUNG SLIDE (16:9 VIEWPORT CANVAS) ── */}
      <div style={{
        flex: 1,
        minHeight: 0,
        zoom: slideZoom,
        padding: compactVideo ? '8px 20px 56px' : landscape ? `14px 28px ${Math.round(48 / slideZoom) + 12}px` : isFullscreen ? '28px 48px 72px 48px' : narrow ? '14px 16px 64px 16px' : '20px 32px 64px 32px',
        overflowX: 'hidden',
        overflowY: narrow || landscape ? 'auto' : 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxSizing: 'border-box',
      }}>
        {/* A. CHẾ ĐỘ CHUYÊN ĐỀ (TOPIC SLIDES) */}
        {deckMode === 'topic' && activeSlide && (() => {
          // Slide 1: Concept / Lý thuyết cốt lõi
          if (activeSlide.kind === 'concept') {
            const hasPoints = !!activeSlide.points && activeSlide.points.length > 0;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow ? 'auto' : '100%' }}>
                <h2 style={{ fontSize: isFullscreen ? '30px' : narrow ? '20px' : '25px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25, paddingBottom: '10px', borderBottom: `2px solid ${color}` }}>
                  {activeSlide.title}
                </h2>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: activeSlide.figure && !narrow ? '1.1fr 1fr' : '1fr',
                  gap: narrow ? '16px' : '28px',
                  flex: narrow ? 'none' : 1,
                  alignItems: narrow ? 'start' : 'center',
                  margin: '18px 0 6px',
                  minHeight: 0,
                }}>
                  {hasPoints ? (
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: isFullscreen ? '20px' : '15px', alignSelf: 'start' }}>
                      {activeSlide.points!.map((pt, pIdx) => (
                        <li key={pIdx} style={{ fontSize: isFullscreen ? '23px' : narrow ? '16px' : '19px', color: '#0f172a', display: 'flex', gap: '12px', lineHeight: 1.45 }}>
                          <span style={{ color, fontWeight: 800, flexShrink: 0 }}>•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ margin: 0, fontSize: '18px', color: '#1e293b', lineHeight: 1.65, alignSelf: 'start' }}>
                      {activeSlide.explain || topicContent.summary}
                    </p>
                  )}
                  {activeSlide.figure && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: narrow ? 'auto' : '100%', minHeight: 0 }}>
                      <div
                        onClick={() => setZoomImage(activeSlide.figure!.src)}
                        style={{ width: '100%', flex: narrow ? 'none' : 1, height: narrow ? '230px' : undefined, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in' }}
                        title="Click to enlarge"
                      >
                        <img
                          src={asset(activeSlide.figure.src)}
                          alt={activeSlide.figure.alt || activeSlide.figure.caption}
                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                      </div>
                      <p style={{ fontSize: '12.5px', color: '#64748b', textAlign: 'center', lineHeight: 1.35, margin: '8px 0 0 0' }}>
                        {activeSlide.figure.caption}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          // Slide 2: Diagram / Sơ đồ kỹ thuật độc lập
          if (activeSlide.kind === 'diagram') {
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: isFullscreen ? '30px' : '25px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25, paddingBottom: '10px', borderBottom: `2px solid ${color}` }}>
                  {activeSlide.title}
                </h2>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '14px 0', minHeight: 0 }}>
                  {activeSlide.figure && (
                    <div
                      onClick={() => setZoomImage(activeSlide.figure!.src)}
                      style={{ width: '100%', height: '88%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in' }}
                      title="Click to enlarge"
                    >
                      <img
                        src={asset(activeSlide.figure.src)}
                        alt={activeSlide.figure.alt || activeSlide.figure.caption}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  )}
                  {activeSlide.figure && (
                    <p style={{ fontSize: '13px', color: '#475569', marginTop: '10px', textAlign: 'center', lineHeight: 1.4, fontWeight: 500 }}>
                      {activeSlide.figure.caption}
                    </p>
                  )}
                </div>
              </div>
            );
          }

          // Slide video ngắn (YouTube)
          if (activeSlide.kind === 'video' && activeSlide.videos) {
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow ? 'auto' : '100%' }}>
                <h2 style={{ fontSize: compactVideo ? '16px' : isFullscreen ? '30px' : narrow ? '20px' : '25px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25, paddingBottom: compactVideo ? '5px' : '10px', borderBottom: `2px solid ${color}` }}>
                  {activeSlide.title}
                </h2>
                <div style={{ flex: narrow ? 'none' : 1, minHeight: 0, marginTop: compactVideo ? '8px' : '14px' }}>
                  <TopicVideoGroup key={activeSlide.id} videos={activeSlide.videos} color={color} narrow={narrow} compact={compactVideo} />
                </div>
              </div>
            );
          }

          // Slide 3: Case Study hiện trường
          if (activeSlide.kind === 'caseStudy' && topicContent.caseStudy) {
            const cs = topicContent.caseStudy;
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow || landscape ? 'auto' : '100%', minHeight: landscape ? '100%' : undefined, flexShrink: 0, justifyContent: 'space-between' }}>
                <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ width: 4, height: 16, background: color, borderRadius: 2 }} />
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                      {activeSlide.category}
                    </span>
                  </div>
                  <h2 style={{ fontSize: isFullscreen ? '26px' : '23px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                    {cs.title}
                  </h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : ('1.2fr 1fr'), gap: '22px', flex: 1, alignItems: 'stretch', margin: '14px 0', minHeight: 0 }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '20px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color, display: 'block', marginBottom: '8px' }}>
                        Plant context and application
                      </span>
                      <p style={{ margin: 0, fontSize: '15px', color: '#1e293b', lineHeight: 1.65 }}>
                        {cs.context}
                      </p>
                    </div>

                    {cs.pitfall && (
                      <div style={{ marginTop: '14px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px 14px', fontSize: '13px', color: '#475569' }}>
                        <strong style={{ color: '#0f172a' }}>Operating note:</strong> {cs.pitfall}
                      </div>
                    )}
                  </div>

                  <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px', minHeight: 0 }}>
                    <div>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '8px' }}>
                        Hardware and communication
                      </span>
                      {cs.hardware && (
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#334155', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {cs.hardware.map((hw, hIdx) => (
                            <li key={hIdx}>{hw}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {cs.figure && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 0, flex: 1 }}>
                        <div
                          onClick={() => setZoomImage(cs.figure!.src)}
                          style={{ width: '100%', flex: 1, minHeight: '110px', maxHeight: '170px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', overflow: 'hidden' }}
                          title="Click to enlarge"
                        >
                          <img src={asset(cs.figure.src)} alt={cs.figure.alt || cs.figure.caption} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        </div>
                        <p style={{ fontSize: '11.5px', color: '#64748b', textAlign: 'center', margin: '6px 0 0 0', lineHeight: 1.3 }}>
                          {cs.figure.caption}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          // Slide 4: Bàn mô phỏng thực nghiệm
          if (activeSlide.kind === 'simulator') {
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow ? 'auto' : '100%', justifyContent: 'space-between' }}>
                <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ width: 4, height: 16, background: color, borderRadius: 2 }} />
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                      {activeSlide.category}
                    </span>
                  </div>
                  <h2 style={{ fontSize: isFullscreen ? '26px' : '23px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                    {activeSlide.title}
                  </h2>
                </div>

                <div style={{ width: '100%', flex: narrow ? 'none' : 1, minHeight: 0, paddingTop: '14px' }}>
                  {narrow ? simulatorNode : <FitToArea minZoom={landscape ? 0.5 : undefined}>{simulatorNode}</FitToArea>}
                </div>
              </div>
            );
          }

          // Slide 5: Kiểm tra nhanh (Compact Quick Check — 1-click instant feedback, optional diagram)
          if (activeSlide.kind === 'quiz' && topicContent.quiz && topicContent.quiz.length > 0) {
            const qIndices = activeSlide.quizIndices && activeSlide.quizIndices.length > 0
              ? activeSlide.quizIndices
              : [activeSlide.quizIndex ?? 0];
            const safePos = Math.min(activeQuizPos, qIndices.length - 1);
            const qIdx = qIndices[safePos] ?? 0;
            const q = topicContent.quiz[qIdx];
            if (!q) return null;

            const userChoice = quizAnswers[qIdx];
            const isAnswered = userChoice !== undefined;
            const isCorrect = userChoice === q.answer;
            const hasFig = !!q.figure;
            const answeredCount = qIndices.filter(idx => quizAnswers[idx] !== undefined).length;
            const correctCount = qIndices.filter(idx => {
              const qq = topicContent.quiz?.[idx];
              return qq && quizAnswers[idx] === qq.answer;
            }).length;

            // Text-only questions have the whole slide, so they use larger type and taller options.
            const roomy = !hasFig && !narrow;

            const optionsBlock = (
              <div style={{ display: 'flex', flexDirection: 'column', gap: roomy ? '18px' : '10px', justifyContent: 'center' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: roomy ? '1fr 1fr' : '1fr',
                  gap: roomy ? '18px' : '10px',
                }}>
                  {q.options.map((opt, oIdx) => {
                    const isSelected = userChoice === oIdx;
                    const isAns = oIdx === q.answer;

                    let bg = '#ffffff';
                    let bColor = '#cbd5e1';
                    let txtColor = '#1e293b';
                    let badgeBg = '#f1f5f9';
                    let badgeBorder = '#cbd5e1';
                    let badgeColor = '#475569';

                    if (isAnswered) {
                      if (isAns) {
                        bg = '#f0fdf4';
                        bColor = '#16a34a';
                        txtColor = '#14532d';
                        badgeBg = '#16a34a';
                        badgeBorder = '#16a34a';
                        badgeColor = '#ffffff';
                      } else if (isSelected) {
                        bg = '#fef2f2';
                        bColor = '#dc2626';
                        txtColor = '#7f1d1d';
                        badgeBg = '#dc2626';
                        badgeBorder = '#dc2626';
                        badgeColor = '#ffffff';
                      } else {
                        bg = '#f8fafc';
                        bColor = '#e2e8f0';
                        txtColor = '#64748b';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                        style={{
                          textAlign: 'left',
                          padding: roomy ? '18px 24px' : isFullscreen ? '12px 16px' : '10px 14px',
                          minHeight: roomy ? 'clamp(84px, 15vh, 150px)' : undefined,
                          borderRadius: roomy ? '8px' : '6px',
                          border: `1.5px solid ${bColor}`,
                          background: bg,
                          color: txtColor,
                          fontSize: roomy ? (isFullscreen ? '23px' : '20px') : isFullscreen ? '15.5px' : '14px',
                          lineHeight: 1.4,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: roomy ? '18px' : '10px',
                          transition: 'border-color 0.15s ease, background 0.15s ease',
                        }}
                      >
                        <span style={{
                          width: roomy ? 40 : 24,
                          height: roomy ? 40 : 24,
                          borderRadius: roomy ? '6px' : '4px',
                          border: `1px solid ${badgeBorder}`,
                          background: badgeBg,
                          color: badgeColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: roomy ? '18px' : '11.5px',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}>
                          {isAnswered && isAns ? (
                            <IconCheck size={roomy ? 22 : 14} strokeWidth={2.5} />
                          ) : isAnswered && isSelected ? (
                            <IconX size={roomy ? 22 : 14} strokeWidth={2.5} />
                          ) : (
                            String.fromCharCode(65 + oIdx)
                          )}
                        </span>
                        <span style={{ flex: 1, fontWeight: isAnswered && (isAns || isSelected) ? 600 : 400 }}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Inline Right/Wrong Strip (replaces the old 45% right-hand box) */}
                {isAnswered ? (
                  <div
                    role="status"
                    style={{
                      padding: roomy ? '16px 20px' : '9px 14px',
                      borderRadius: '6px',
                      background: isCorrect ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${isCorrect ? '#86efac' : '#fecaca'}`,
                      borderLeft: `4px solid ${isCorrect ? '#16a34a' : '#dc2626'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '210px', fontSize: roomy ? '17px' : isFullscreen ? '14.5px' : '13.5px', color: '#1e293b', lineHeight: 1.45 }}>
                      <strong style={{ color: isCorrect ? '#15803d' : '#b91c1c' }}>
                        {isCorrect ? 'Correct — ' : `Incorrect (Answer: ${String.fromCharCode(65 + q.answer)}) — `}
                      </strong>
                      <span>{q.explain}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => setQuizAnswers(prev => {
                          const next = { ...prev };
                          delete next[qIdx];
                          return next;
                        })}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Try again
                      </button>
                      {safePos < qIndices.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setActiveQuizPos(safePos + 1)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '4px',
                            border: 'none',
                            background: color,
                            color: '#ffffff',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>Question {safePos + 2}</span>
                          <IconChevronRight size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: roomy ? '16px' : '12px', color: '#475569', minHeight: roomy ? '64px' : undefined }}>
                    Select an option (A–D) to check your answer immediately.
                  </div>
                )}
              </div>
            );

            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow || landscape ? 'auto' : '100%', minHeight: landscape ? '100%' : undefined, flexShrink: 0 }}>
                {/* Compact Header with Inline Question Switcher */}
                <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ width: 4, height: 16, background: color, borderRadius: 2 }} />
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                        {activeSlide.category} · Question {safePos + 1} of {qIndices.length}
                      </span>
                      {answeredCount > 0 && qIndices.length > 1 && (
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#334155', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '1px 8px', borderRadius: '999px' }}>
                          {correctCount}/{qIndices.length} correct
                        </span>
                      )}
                    </div>

                    {qIndices.length > 1 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {qIndices.map((idx, pos) => {
                          const ans = quizAnswers[idx];
                          const done = ans !== undefined;
                          const ok = done && ans === topicContent.quiz![idx]?.answer;
                          const curr = pos === safePos;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveQuizPos(pos)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                border: curr
                                  ? `1.5px solid ${color}`
                                  : done
                                  ? `1px solid ${ok ? '#16a34a' : '#dc2626'}`
                                  : '1px solid #cbd5e1',
                                background: curr
                                  ? `${color}14`
                                  : done
                                  ? (ok ? '#f0fdf4' : '#fef2f2')
                                  : '#ffffff',
                                color: curr ? color : done ? (ok ? '#15803d' : '#b91c1c') : '#475569',
                                fontSize: '11.5px',
                                fontWeight: curr || done ? 700 : 600,
                                cursor: 'pointer',
                              }}
                            >
                              <span>Q{pos + 1}</span>
                              {done && (ok ? <IconCheck size={11} strokeWidth={2.5} /> : <IconX size={11} strokeWidth={2.5} />)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <h2 style={{ fontSize: narrow ? '17.5px' : roomy ? (isFullscreen ? '32px' : '27px') : isFullscreen ? '23px' : '20px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.35 }}>
                    {q.q}
                  </h2>
                </div>

                {/* Main Quiz Body: 2x2 compact grid if text-only, or Options + Diagram if q.figure is provided */}
                {hasFig ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: narrow ? '1fr' : '1.15fr 0.85fr',
                    gap: '20px',
                    flex: narrow ? 'none' : 1,
                    alignItems: 'center',
                    margin: '14px 0 4px',
                    minHeight: 0,
                  }}>
                    {optionsBlock}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '12px',
                      height: narrow ? 'auto' : '100%',
                      minHeight: 0,
                    }}>
                      <div
                        onClick={() => setZoomImage(q.figure!.src)}
                        style={{
                          width: '100%',
                          flex: narrow ? 'none' : 1,
                          height: narrow ? '200px' : undefined,
                          minHeight: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'zoom-in',
                          background: '#ffffff',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          overflow: 'hidden',
                        }}
                        title="Click to enlarge"
                      >
                        <img
                          src={asset(q.figure!.src)}
                          alt={q.figure!.alt || q.figure!.caption}
                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                      </div>
                      <p style={{ fontSize: '12px', color: '#475569', textAlign: 'center', lineHeight: 1.35, margin: '8px 0 0 0' }}>
                        {q.figure!.caption}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div style={{ flex: narrow ? 'none' : 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', margin: '18px 0 4px', width: '100%' }}>
                    {optionsBlock}
                  </div>
                )}
              </div>
            );
          }

          // Slide Practice (nếu có)
          if (activeSlide.kind === 'practice') {
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: isFullscreen ? '28px' : '24px', fontWeight: 800, color: '#0f172a', margin: 0, paddingBottom: '10px', borderBottom: `2px solid ${color}` }}>
                  {activeSlide.title}
                </h2>
                <div style={{ flex: 1, margin: '18px 0', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                  {(activeSlide.steps || []).map((st, sIdx) => (
                    <div key={sIdx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '12px 16px', fontSize: '16px', color: '#0f172a' }}>
                      <span style={{ width: 24, height: 24, borderRadius: '50%', background: color, color: '#fff', fontWeight: 800, fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {sIdx + 1}
                      </span>
                      <span style={{ lineHeight: 1.5 }}>{st}</span>
                    </div>
                  ))}
                  {activeSlide.explain && (
                    <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6, margin: '6px 0 0 0' }}>{activeSlide.explain}</p>
                  )}
                </div>
              </div>
            );
          }

          // Slide 6: Cột mốc hoàn thành Bài học & Module (Lesson / Module Completion Milestone)
          if (activeSlide.kind === 'milestone') {
            const modLessons = moduleInfo?.lessons || [];
            const modCompletedLessons = modLessons.filter((ml) => {
              if (ml.slug === lessonSlug) return isLessonComplete;
              const lp = progress.lessons[ml.slug];
              return !!(lp?.completed || (ml.totalTopics > 0 && (lp?.completedTopics?.length || 0) >= ml.totalTopics));
            });
            const isEntireModuleDone = modLessons.length > 0 && modCompletedLessons.length >= modLessons.length;
            const missingTopics = topics.filter((t) => !completedTopics.includes(t.slug));
            const firstMissing = missingTopics[0];
            const missingNums = missingTopics
              .map((t, i) => t.title.match(/^(\d+\.\d+)/)?.[1] || `${topics.indexOf(t) + 1 || i + 1}`)
              .join(', ');

            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', overflowY: 'auto', gap: '16px' }}>
                {/* Celebration Header */}
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: `4px solid ${isLessonComplete ? color : '#cbd5e1'}`,
                  borderRadius: '12px',
                  padding: narrow ? '16px' : '22px 28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}>
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: isLessonComplete ? color : '#475569', fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', fontVariantNumeric: 'tabular-nums' }}>
                      {isLessonComplete && <ProgressMark state="done" color={color} />}
                      <span>
                        {!isLessonComplete ? 'End of lesson' : isEntireModuleDone ? 'Module complete' : 'Lesson complete'}
                        {` (${completedCount}/${topics.length} topics)`}
                      </span>
                    </div>
                    <h2 style={{ fontSize: isFullscreen ? '28px' : '22px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                      {!isLessonComplete
                        ? `${completedCount} of ${topics.length} topics done`
                        : isEntireModuleDone && moduleInfo
                        ? `${moduleInfo.label} complete`
                        : `${lessonId ? `Lesson ${String(lessonId).padStart(2, '0')}: ` : ''}${lessonTitle}`}
                    </h2>
                    <p style={{ fontSize: '14px', color: '#334155', margin: 0 }}>
                      {!isLessonComplete
                        ? `Finish topic${missingTopics.length > 1 ? 's' : ''} ${missingNums} to complete ${lessonId ? `Lesson ${String(lessonId).padStart(2, '0')}` : 'this lesson'}.`
                        : isEntireModuleDone
                        ? 'All lessons and topics in this module are done.'
                        : `All ${topics.length} topics in this lesson are done.`}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {!isLessonComplete && firstMissing ? (
                      <Link
                        href={`/lessons/${lessonSlug}/${firstMissing.slug}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: color,
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '14px',
                          padding: '12px 20px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                        }}
                      >
                        <span>Go to {firstMissing.title.match(/^(\d+\.\d+)/)?.[1] || 'next topic'}</span>
                        <IconChevronRight size={14} strokeWidth={2.5} />
                      </Link>
                    ) : nextLesson ? (
                      <Link
                        href={nextLesson.firstTopicSlug ? `/lessons/${nextLesson.slug}/${nextLesson.firstTopicSlug}` : `/lessons/${nextLesson.slug}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: color,
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '14px',
                          padding: '12px 20px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                        }}
                      >
                        <span>Lesson {String(nextLesson.id).padStart(2, '0')}: {nextLesson.title}</span>
                        <IconChevronRight size={14} strokeWidth={2.5} />
                      </Link>
                    ) : (
                      <Link
                        href={industry.open ? '/industry' : '/progress'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: color,
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: '14px',
                          padding: '12px 20px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                        }}
                      >
                        <span>{industry.open ? 'After the course: PLCs in industry' : 'Course progress'}</span>
                        <IconChevronRight size={14} strokeWidth={2.5} />
                      </Link>
                    )}
                    <Link
                      href={`/lessons/${lessonSlug}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: '13px',
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      Lesson overview
                    </Link>
                  </div>
                </div>

                {lessonSlug === LAST_LESSON_SLUG && !industry.open && (
                  <p style={{ margin: 0, fontSize: '14px', color: '#334155' }}>
                    One more chapter opens when every topic of this lesson is finished and its Quick Check is answered correctly: {industry.passedCount} of {industry.totalCount} done.
                  </p>
                )}

                {/* Two-column Checklist: Topics in this Lesson + Module Roadmap */}
                <div style={{ display: 'grid', gridTemplateColumns: narrow || !moduleInfo ? 'minmax(0, 1fr)' : 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '18px', ...(narrow ? { flexShrink: 0 } : { flex: 1, minHeight: 0 }) }}>
                  {/* Topics Checklist */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px 18px', overflowY: narrow ? 'visible' : 'auto', minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '10px', fontVariantNumeric: 'tabular-nums' }}>
                      Topics ({completedCount}/{topics.length} done)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: topics.length > 5 && !narrow ? '1fr 1fr' : '1fr', gap: '8px' }}>
                      {topics.map((t, idx) => {
                        const done = completedTopics.includes(t.slug);
                        return (
                          <button
                            key={t.slug}
                            onClick={() => router.push(`/lessons/${lessonSlug}/${t.slug}`)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '8px 10px',
                              borderRadius: '6px',
                              border: '1px solid #e2e8f0',
                              background: done ? '#ffffff' : '#f8fafc',
                              color: '#0f172a',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            <span style={{
                              width: 18,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#94a3b8',
                              fontVariantNumeric: 'tabular-nums',
                            }}>
                              {done ? <ProgressMark state="done" color={color} /> : idx + 1}
                            </span>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Module Roadmap Status */}
                  {moduleInfo && (
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px 10px', marginBottom: '10px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: color }}>
                            {moduleInfo.label}
                          </span>
                          <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', fontVariantNumeric: 'tabular-nums' }}>
                            {modCompletedLessons.length}/{modLessons.length} lessons done
                          </span>
                        </div>

                        {/* Module bar */}
                        <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', marginBottom: '14px' }}>
                          <div style={{
                            height: '100%',
                            width: `${Math.round((modCompletedLessons.length / Math.max(1, modLessons.length)) * 100)}%`,
                            background: color,
                            transition: 'width 0.3s ease',
                          }} />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {modLessons.map((ml) => {
                            const mlProg = progress.lessons[ml.slug];
                            const mlDoneCount = ml.slug === lessonSlug ? completedCount : (mlProg?.completedTopics?.length || 0);
                            const mlDone = ml.slug === lessonSlug
                              ? isLessonComplete
                              : !!(mlProg?.completed || (ml.totalTopics > 0 && mlDoneCount >= ml.totalTopics));

                            return (
                              <Link
                                key={ml.slug}
                                href={ml.firstTopicSlug ? `/lessons/${ml.slug}/${ml.firstTopicSlug}` : `/lessons/${ml.slug}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '10px',
                                  padding: '9px 12px',
                                  borderRadius: '8px',
                                  background: '#ffffff',
                                  border: `1px solid ${ml.slug === lessonSlug ? color : '#e2e8f0'}`,
                                  textDecoration: 'none',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                  <span style={{
                                    width: 20,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}>
                                    <ProgressMark
                                      state={mlDone ? 'done' : ml.slug === lessonSlug ? 'current' : 'todo'}
                                      color={color}
                                    />
                                  </span>
                                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    Lesson {String(ml.id).padStart(2, '0')}: {ml.title}
                                  </span>
                                </div>
                                <span style={{ fontSize: '11px', fontWeight: 700, color: mlDone ? color : '#64748b', flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
                                  {mlDone ? 'Done' : `${Math.min(mlDoneCount, ml.totalTopics)}/${ml.totalTopics}`}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                        {isEntireModuleDone
                          ? `All lessons in ${moduleInfo.shortLabel} are done.`
                          : `${modLessons.length - modCompletedLessons.length} lesson(s) left in ${moduleInfo.shortLabel}.`}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          return null;
        })()}

        {/* B. CHẾ ĐỘ TOÀN CHƯƠNG (CHAPTER DECK) */}
        {deckMode === 'chapter' && (() => {
          // Slide 0: Overview & CLO
          if (currentSlide === 0) {
            return (
              <div style={{ display: 'flex', flexDirection: 'column', height: narrow ? 'auto' : '100%', justifyContent: 'space-between' }}>
                <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ width: 4, height: 16, background: color, borderRadius: 2 }} />
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                      Lesson overview, course {courseCode}
                    </span>
                  </div>
                  <h1 style={{ fontSize: isFullscreen ? '28px' : '25px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                    {lessonTitle}
                  </h1>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : ('1.2fr 1fr'), gap: '22px', flex: 1, alignItems: 'stretch', margin: '14px 0', minHeight: 0 }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '20px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color, marginBottom: '8px', display: 'block' }}>
                        Lesson objectives
                      </span>
                      <p style={{ margin: 0, fontSize: '15.5px', color: '#1e293b', lineHeight: 1.65 }}>
                        {lessonFile?.overview || 'This lesson covers the fundamentals and the practical methods of automation with PLCs.'}
                      </p>
                    </div>
                  </div>

                  <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                      Course learning outcomes (CLO)
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px', color: '#334155', lineHeight: 1.65, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(lessonFile?.objectives || [
                        'Explain the hardware architecture and scan cycle of the S7-1200.',
                        'Design isolated I/O wiring to industrial practice.',
                        'Implement real-time control blocks in TIA Portal.',
                      ]).map((obj, oIdx) => (
                        <li key={oIdx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          }

          // Slide 1..N: Từng chuyên đề trong chương
          const topicIdx = currentSlide - 1;
          const chTopic = chapterTopics[topicIdx];
          if (!chTopic) return null;

          const chFig = chTopic.figures && chTopic.figures[0];
          const chBody = chTopic.body && chTopic.body[0];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div style={{ borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                  <span style={{ width: 4, height: 16, background: color, borderRadius: 2 }} />
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
                    Topic {String(currentSlide).padStart(2, '0')} of {String(chapterTopics.length).padStart(2, '0')}
                  </span>
                </div>
                <h2 style={{ fontSize: isFullscreen ? '26px' : '23px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.25 }}>
                  {chTopic.title}
                </h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : (chFig ? '1.15fr 1fr' : '1fr'), gap: '22px', flex: 1, alignItems: 'stretch', margin: '14px 0', minHeight: 0 }}>
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color, display: 'block', marginBottom: '8px' }}>
                      Core concept
                    </span>
                    <p style={{ margin: 0, fontSize: '15.5px', color: '#1e293b', lineHeight: 1.65 }}>
                      {chBody?.text || chTopic.summary}
                    </p>
                  </div>

                  {chBody?.keyPoints && chBody.keyPoints.length > 0 && (
                    <div style={{ marginTop: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '6px' }}>
                        Key points
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {chBody.keyPoints.slice(0, 3).map((kp, kIdx) => (
                          <div key={kIdx} style={{ fontSize: '13px', color: '#334155', display: 'flex', gap: '6px' }}>
                            <span style={{ color, fontWeight: 700 }}>•</span>
                            <span>{kp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {chFig && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '14px', height: '100%' }}>
                    <div
                      onClick={() => setZoomImage(chFig.src)}
                      style={{ width: '100%', height: '88%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in', background: '#ffffff', borderRadius: '4px', border: '1px solid #e2e8f0', overflow: 'hidden' }}
                      title="Click to enlarge"
                    >
                      <img
                        src={asset(chFig.src)}
                        alt={chFig.alt || chFig.caption}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>
                    <p style={{ fontSize: '12px', color: '#475569', marginTop: '8px', textAlign: 'center', lineHeight: 1.35, fontWeight: 500, margin: '8px 0 0 0' }}>
                      {chFig.caption}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* ── 3. THANH ĐIỀU HƯỚNG DƯỚI ĐÁY (PERSISTENT BOTTOM NAVIGATION) ── */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '48px',
        background: '#f8fafc',
        borderTop: '1px solid #cbd5e1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: narrow ? '0 8px' : '0 20px',
        opacity: showControls ? 1 : 0,
        transition: 'opacity 0.25s ease',
        zIndex: 30,
      }}>
        <button
          onClick={handlePrev}
          disabled={currentSlide === 0 && (deckMode === 'chapter' || currentIndex === 0)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            borderRadius: '3px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            color: currentSlide === 0 && (deckMode === 'chapter' || currentIndex === 0) ? '#94a3b8' : '#0f172a',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: currentSlide === 0 && (deckMode === 'chapter' || currentIndex === 0) ? 'not-allowed' : 'pointer',
          }}
        >
          <IconChevronLeft size={16} />
          Previous
        </button>

        {(() => {
          const isAtEndOfCurrentTopic = deckMode === 'topic' && currentSlide === currentTotalSlides - 1;
          const isPreMilestoneOnLastTopic =
            deckMode === 'topic' &&
            currentIndex === topics.length - 1 &&
            topicSlides[topicSlides.length - 1]?.kind === 'milestone' &&
            currentSlide === topicSlides.length - 2;
          const isChapterEnd = deckMode === 'chapter' && currentSlide === currentTotalSlides - 1;

          let btnLabel = 'Next';
          let btnBg = color;
          if (isChapterEnd) {
            btnBg = '#cbd5e1';
          } else if (isPreMilestoneOnLastTopic) {
            btnLabel = narrow ? 'Finish' : 'Finish lesson';
          } else if (isAtEndOfCurrentTopic && currentIndex < topics.length - 1) {
            const nextNum = topics[currentIndex + 1].title.match(/^(\d+\.\d+)/)?.[1] || `Topic ${currentIndex + 2}`;
            btnLabel = narrow ? `Next ${nextNum}` : `Next: ${nextNum}`;
          } else if (isAtEndOfCurrentTopic && currentIndex === topics.length - 1) {
            btnLabel = nextLesson ? (narrow ? `Lesson ${nextLesson.id}` : `Next: Lesson ${String(nextLesson.id).padStart(2, '0')}`) : 'Overview';
          }

          return (
            <button
              onClick={handleNext}
              disabled={isChapterEnd}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                background: btnBg,
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: isChapterEnd ? 'not-allowed' : 'pointer',
                transition: 'background 0.15s ease',
              }}
            >
              {btnLabel}
              <IconChevronRight size={16} />
            </button>
          );
        })()}
      </div>

      {/* Progress bar: always visible, also when the controls are hidden */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '4px', background: '#e2e8f0', zIndex: 31 }}>
        <div style={{ width: `${((currentSlide + 1) / Math.max(currentTotalSlides, 1)) * 100}%`, height: '100%', background: color, transition: 'width 0.25s ease' }} />
      </div>

      {/* ── 4. DRAWER MỤC LỤC NHẢY NHANH ── */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.4)',
            zIndex: 100,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '320px',
              height: '100%',
              background: '#ffffff',
              borderLeft: '1px solid #cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #cbd5e1', paddingBottom: '12px', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                {deckMode === 'topic' ? 'Topic Slides' : 'Lesson Contents'}
              </h3>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
              >
                <IconX size={16} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {deckMode === 'topic' ? (
                topicSlides.map((sl, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setCurrentSlide(idx); setDrawerOpen(false); }}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '3px',
                      border: `1px solid ${currentSlide === idx ? color : '#e2e8f0'}`,
                      background: currentSlide === idx ? `${color}10` : '#f8fafc',
                      color: currentSlide === idx ? color : '#334155',
                      fontSize: '12.5px',
                      fontWeight: currentSlide === idx ? 700 : 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: '11px', color: '#94a3b8' }}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sl.title}
                    </span>
                  </button>
                ))
              ) : (
                <>
                  <button
                    onClick={() => { setCurrentSlide(0); setDrawerOpen(false); }}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '3px',
                      border: `1px solid ${currentSlide === 0 ? color : '#e2e8f0'}`,
                      background: currentSlide === 0 ? `${color}10` : '#f8fafc',
                      color: currentSlide === 0 ? color : '#334155',
                      fontSize: '12.5px',
                      fontWeight: currentSlide === 0 ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    00. Lesson overview & CLO
                  </button>
                  {chapterTopics.map((ct, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setCurrentSlide(idx + 1); setDrawerOpen(false); }}
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        borderRadius: '3px',
                        border: `1px solid ${currentSlide === idx + 1 ? color : '#e2e8f0'}`,
                        background: currentSlide === idx + 1 ? `${color}10` : '#f8fafc',
                        color: currentSlide === idx + 1 ? color : '#334155',
                        fontSize: '12.5px',
                        fontWeight: currentSlide === idx + 1 ? 700 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontFamily: 'Consolas, monospace', fontSize: '11px', color: '#94a3b8' }}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ct.title}
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── 5. DRAWER GHI CHÚ GIẢNG VIÊN (SPEAKER NOTES) ── */}
      {notesOpen && (
        <div style={{
          position: 'absolute',
          bottom: '48px',
          left: 0,
          right: 0,
          maxHeight: '180px',
          background: '#ffffff',
          borderTop: '2px solid #0072BD',
          padding: '16px 24px',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#0072BD' }}>
              Speaker notes
            </span>
            <button
              onClick={() => setNotesOpen(false)}
              aria-label="Close"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
            >
              <IconX size={14} />
            </button>
          </div>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
            {deckMode === 'topic' ? activeSlide?.explain || '' : ''}
          </p>
        </div>
      )}

      {/* ── 6. MODAL ZOOM PHÓNG TO SƠ ĐỒ ── */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.85)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px',
            cursor: 'zoom-out',
          }}
        >
          <img
            src={asset(zoomImage)}
            alt="Enlarged figure"
            style={{ maxWidth: '95%', maxHeight: '95%', objectFit: 'contain', borderRadius: '4px' }}
          />
        </div>
      )}
    </div>
  );
}
