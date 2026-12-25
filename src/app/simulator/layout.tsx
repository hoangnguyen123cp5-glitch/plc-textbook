import SiteNav from '@/components/layout/SiteNav';

/* Own layout: without the lesson sidebar the page loads less code and the editor gets the full width. */
export default function SimulatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <SiteNav layout="centered" position="sticky" cta={{ label: 'All Lessons', href: '/lessons' }} />
      <main style={{ padding: '20px clamp(8px, 2vw, 28px) 40px' }}>{children}</main>
    </div>
  );
}
