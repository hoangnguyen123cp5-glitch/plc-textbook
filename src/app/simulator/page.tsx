import type { Metadata } from 'next';
import Link from 'next/link';
import { IconChevronLeft } from '@/components/ui/TechnicalIcons';
import TIALadderEditor from '@/components/animations/TIALadderEditor';

export const metadata: Metadata = {
  title: 'PLC Compiler — International School, VNU Hanoi',
  description: 'Write, compile and run S7-1200 ladder programs in the browser, without TIA Portal.',
};

export default function SimulatorPage() {
  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
      <div style={{ marginBottom: '16px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#a3a3a3', marginBottom: '8px' }}>
          Interactive Tool
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: '8px' }}>
          PLC Compiler
        </h1>
        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.6 }}>
          Write a ladder program, compile it, run it on a virtual CPU 1214C and let it control a virtual machine. It works in the browser on a phone or an older computer; TIA Portal and PLCSIM are not needed.
        </p>
      </div>

      <TIALadderEditor withPlant />

      <p style={{ fontSize: '13px', color: '#737373', lineHeight: 1.6, marginTop: '14px' }}>
        Instructions: contacts, positive and negative edge, coils, set/reset, parallel branches, the timers TON, TOF, TP and TONR, the counters CTU, CTD and CTUD, integer compare, MOVE and the four arithmetic instructions.
      </p>

      <div style={{ marginTop: '32px', textAlign: 'center' }}>
        <Link href="/lessons" className="btn-primary" style={{ background: '#1a3a6b', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <IconChevronLeft size={14} strokeWidth={2.5} />
          Back to lessons
        </Link>
      </div>
    </div>
  );
}
