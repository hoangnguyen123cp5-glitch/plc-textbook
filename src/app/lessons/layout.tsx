'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SiteNav, { NAV_HEIGHT } from '@/components/layout/SiteNav';
import { lessons } from '@/lib/lessons';
import { COURSE_MODULES, getPartStartingAt } from '@/lib/progress';
import IndustryLink from '@/components/industry/IndustryLink';
import { useProgress } from '@/hooks/useProgress';

import ProgressMark from '@/components/content/ProgressMark';
/*
 * Layout khoá học = nav + sidebar mục lục + cột nội dung.
 *
 * Mọi quyết định theo kích thước màn hình nằm trong CSS (globals.css, khối
 * "RESPONSIVE — layout bài học"), KHÔNG đọc window.innerWidth trong render.
 * React ở đây chỉ giữ đúng một trạng thái: ngăn kéo đang mở hay đóng.
 *
 * Chiều cao nav được truyền xuống CSS qua biến --nav-h để sidebar bám theo,
 * lấy từ cùng một hằng số mà SiteNav dùng — không có con số 60 nào bị lặp lại.
 */

export default function LessonsLayout({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const progress = useProgress();

  // Đổi bài thì đóng ngăn kéo — trên tablet/điện thoại người dùng bấm một bài
  // xong sẽ muốn thấy nội dung ngay, không phải tự tay đóng menu.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Khoá cuộn nền khi ngăn kéo mở, tránh hiện tượng "scroll chaining" trên iOS
  // (vuốt trong sidebar làm trang phía sau cuộn theo).
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  // Esc để đóng — bàn phím ngoài trên iPad, và là chuẩn a11y cho dialog.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div
      style={
        {
          minHeight: '100vh',
          background: '#fff',
          display: 'flex',
          flexDirection: 'column',
          '--nav-h': `${NAV_HEIGHT}px`,
        } as React.CSSProperties
      }
    >
      {/* ── TOP NAV (dùng chung toàn site — components/layout/SiteNav.tsx) ── */}
      <SiteNav
        layout="centered"
        position="sticky"
        onMenuClick={() => setDrawerOpen((o) => !o)}
        menuExpanded={drawerOpen}
        cta={{ label: 'All Lessons', href: '/lessons' }}
      />

      {/* ── BODY: SIDEBAR + CONTENT ── */}
      <div className="lesson-shell">
        {/* Lớp phủ — CSS tự ẩn nó từ 1080px trở lên */}
        {drawerOpen && (
          <div className="lesson-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
        )}

        {/* ── SIDEBAR ──
            Từ 1080px trở lên: nằm trong dòng chảy, luôn hiện.
            Dưới 1080px: ngăn kéo cố định, trượt vào theo data-open. */}
        <aside className="lesson-sidebar" data-open={drawerOpen} aria-label="Course Curriculum">
          <div style={{ padding: '14px 12px 24px' }}>
            {COURSE_MODULES.map((mod) => {
              const modLessons = lessons.filter((l) => (mod.lessonIds as readonly number[]).includes(l.id));
              const doneLessonsCount = modLessons.filter((l) => {
                const lp = progress.lessons[l.slug];
                return !!(lp?.completed || (l.totalTopics > 0 && (lp?.completedTopics?.length || 0) >= l.totalTopics));
              }).length;
              const part = getPartStartingAt(mod.id);
              const isModDone = modLessons.length > 0 && doneLessonsCount >= modLessons.length;

              return (
                <div key={mod.id} style={{ marginBottom: '14px' }}>
                  {part && (
                    <div style={{ padding: '6px 10px', fontSize: '12px', fontWeight: 800, color: '#0a0a0a' }}>
                      {part.label}
                    </div>
                  )}
                  {/* Module Header with Completion Status */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '5px 10px',
                      marginBottom: '4px',
                      borderRadius: '6px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        color: mod.color,
                      }}
                    >
                      {mod.label}
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: isModDone ? mod.color : '#64748b',
                        background: isModDone ? `${mod.color}12` : '#f1f5f9',
                        padding: '1px 6px',
                        borderRadius: '999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {isModDone && <ProgressMark state="done" color={mod.color} size={10} />}
                      {isModDone ? 'Done' : `${doneLessonsCount}/${modLessons.length}`}
                    </span>
                  </div>

                  {modLessons.map((lesson) => {
                    const isActive =
                      pathname === `/lessons/${lesson.slug}` ||
                      pathname.startsWith(`/lessons/${lesson.slug}/`);
                    const color = lesson.color;
                    const lp = progress.lessons[lesson.slug];
                    const completedTopics = lp?.completedTopics || [];
                    const doneCount = lesson.topics.filter((t) => completedTopics.includes(t.slug)).length;
                    const isLessonDone = !!(
                      lp?.completed ||
                      (lesson.totalTopics > 0 && doneCount >= lesson.totalTopics)
                    );

                    return (
                      <div key={lesson.id} style={{ marginBottom: '2px' }}>
                        <Link
                          href={`/lessons/${lesson.slug}`}
                          aria-current={isActive ? 'page' : undefined}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            background: isActive ? '#f0f4ff' : 'transparent',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) e.currentTarget.style.background = '#f5f5f5';
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <span
                            style={{
                              width: 3,
                              height: 18,
                              borderRadius: 99,
                              background: isLessonDone || isActive ? color : '#e5e5e5',
                              flexShrink: 0,
                              transition: 'background 0.15s',
                            }}
                          />
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#a3a3a3',
                              minWidth: '18px',
                              display: 'inline-flex',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {isLessonDone ? <ProgressMark state="done" color={color} size={11} /> : String(lesson.id).padStart(2, '0')}
                          </span>
                          <span
                            style={{
                              fontSize: '12.5px',
                              fontWeight: isActive ? 700 : 500,
                              color: isActive ? '#1a3a6b' : '#404040',
                              lineHeight: 1.3,
                              flex: 1,
                            }}
                          >
                            {lesson.title}
                          </span>
                          {doneCount > 0 && !isLessonDone && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                color: color,
                                background: `${color}12`,
                                padding: '1px 5px',
                                borderRadius: '4px',
                                flexShrink: 0,
                              }}
                            >
                              {doneCount}/{lesson.totalTopics}
                            </span>
                          )}
                        </Link>

                        {/* Expanded Continuous Topic Rail for Active Lesson */}
                        {isActive && lesson.topics.length > 0 && (
                          <div
                            style={{
                              margin: '3px 0 6px 22px',
                              paddingLeft: '10px',
                              borderLeft: '1.5px solid #e2e8f0',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                            }}
                          >
                            {lesson.topics.map((topic) => {
                              const tHref = `/lessons/${lesson.slug}/${topic.slug}`;
                              const isTopicCurr = pathname === tHref || pathname === `${tHref}/`;
                              const isTopicDone = completedTopics.includes(topic.slug);
                              return (
                                <Link
                                  key={topic.slug}
                                  href={tHref}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    textDecoration: 'none',
                                    background: isTopicCurr ? `${color}12` : 'transparent',
                                    color: isTopicCurr ? color : isTopicDone ? '#334155' : '#64748b',
                                    fontSize: '11.5px',
                                    fontWeight: isTopicCurr || isTopicDone ? 700 : 500,
                                  }}
                                >
                                  <ProgressMark
                                    state={isTopicDone ? 'done' : isTopicCurr ? 'current' : 'todo'}
                                    color={color}
                                    size={10}
                                  />
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {topic.title}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            <IndustryLink compact />
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main
          className="lesson-main"
          style={
            (pathname === '/lessons/10-closed-loop-pid' || pathname === '/lessons/10-closed-loop-pid/')
              ? {
                  padding: '12px 18px',
                  height: 'calc(100vh - var(--nav-h, 60px))',
                  overflow: 'hidden',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                }
              : pathname.split('/').filter(Boolean).length >= 3
              ? { padding: '16px 20px', overflowX: 'hidden' }
              : pathname.split('/').filter(Boolean).length === 2
              ? { padding: '32px 36px', overflowX: 'hidden' }
              : undefined
          }
        >
          <div
            className={
              pathname.split('/').filter(Boolean).length >= 3 || pathname.startsWith('/industry')
                ? 'lesson-col-wide'
                : 'lesson-col'
            }
            style={
              (pathname === '/lessons/10-closed-loop-pid' || pathname === '/lessons/10-closed-loop-pid/')
                ? {
                    maxWidth: '1360px',
                    width: '100%',
                    height: '100%',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                  }
                : pathname.split('/').filter(Boolean).length >= 3
                ? { maxWidth: '1440px', width: '100%', margin: '0 auto' }
                : pathname.split('/').filter(Boolean).length === 2
                ? { maxWidth: '1080px', width: '100%', margin: '0 auto' }
                : undefined
            }
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
