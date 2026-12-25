'use client';

import { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useIndustryAccess } from '@/lib/industryAccess';

const IndustryChapter = dynamic(() => import('./IndustryChapter'), { ssr: false });
const never = () => () => {};

/**
 * Shows the chapter only after Lesson 15 is finished in this browser.
 * The site is static, so this hides the chapter but does not protect it.
 */
export default function IndustryGate() {
  const { open } = useIndustryAccess();
  const mounted = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

  // Progress is unknown until the page runs in the browser.
  if (!mounted) return null;
  if (open) return <IndustryChapter />;

  return (
    <div style={{ maxWidth: '620px', margin: '48px auto', color: '#17191b' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, color: '#1a3a6b', marginBottom: '12px' }}>
        This chapter opens after Lesson 15
      </h1>
      <p style={{ fontSize: '16px', lineHeight: 1.6, marginBottom: '12px' }}>
        It builds on all the lessons before it. Finish Lesson 15 and answer its Quick Checks correctly, and the chapter appears in the lesson list.
      </p>
      <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#4d5661', marginBottom: '22px' }}>
        Progress is stored in this browser only. If you studied on another device, answer the Quick Checks of Lesson 15 here as well.
      </p>
      <Link href="/lessons" className="btn-primary" style={{ background: '#1a3a6b' }}>
        Continue the course
      </Link>
    </div>
  );
}
