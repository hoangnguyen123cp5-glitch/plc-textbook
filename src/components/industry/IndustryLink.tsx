'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useIndustryAccess } from '@/lib/industryAccess';

/** Link to the chapter after Lesson 15. Renders nothing until the student has finished that lesson. */
export default function IndustryLink({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname() || '';
  const { open } = useIndustryAccess();
  if (!open) return null;

  const active = pathname.startsWith('/industry');
  if (compact) {
    return (
      <Link
        href="/industry"
        aria-current={active ? 'page' : undefined}
        style={{
          display: 'block',
          padding: '8px 10px',
          borderRadius: '8px',
          background: active ? '#f0f4ff' : 'transparent',
          color: '#1a3a6b',
          fontSize: '12.5px',
          fontWeight: 700,
          lineHeight: 1.3,
          textDecoration: 'none',
        }}
      >
        After the course: PLCs in industry
      </Link>
    );
  }
  return (
    <Link
      href="/industry"
      style={{
        display: 'block',
        flex: 1,
        marginTop: '28px',
        padding: '16px 20px',
        border: '1px solid #1a3a6b',
        borderRadius: '10px',
        color: '#0a0a0a',
        textDecoration: 'none',
      }}
    >
      <span style={{ display: 'block', fontSize: '15px', fontWeight: 700, color: '#1a3a6b', marginBottom: '2px' }}>
        After the course: PLCs in industry
      </span>
      <span style={{ fontSize: '13px', color: '#525252' }}>Standards for PLC programs, how a program is organised, and seven real applications</span>
    </Link>
  );
}
