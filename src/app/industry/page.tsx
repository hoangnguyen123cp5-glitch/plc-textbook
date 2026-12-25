import type { Metadata } from 'next';
import IndustryGate from '@/components/industry/IndustryGate';

// Hidden until Lesson 15, so it stays out of search results and out of sitemap.ts.
export const metadata: Metadata = {
  title: 'PLCs in industry — International School, VNU Hanoi',
  robots: { index: false, follow: false },
};

export default function IndustryPage() {
  return <IndustryGate />;
}
