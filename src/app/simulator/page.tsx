import Link from 'next/link';
import TIALadderEditor from '@/components/animations/TIALadderEditor';

export default function SimulatorPage() {
  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', color: '#a3a3a3', textTransform: 'uppercase', marginBottom: '8px' }}>
          Interactive Tool
        </p>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: '8px' }}>
          PLC Simulator
        </h1>
        <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.6 }}>
          Write a ladder program, download it to the virtual CPU and watch the signal flow — no hardware required.
        </p>
      </div>

      <TIALadderEditor />

      <p style={{ fontSize: '13px', color: '#737373', lineHeight: 1.6, marginTop: '14px' }}>
        Instructions: contacts, positive and negative edge, coils, set/reset, parallel branches, the timers TON, TOF, TP and TONR, the counters CTU, CTD and CTUD, integer compare, MOVE and the four arithmetic instructions.
      </p>

      <div style={{ marginTop: '32px', textAlign: 'center' }}>
        <Link href="/lessons" className="btn-primary" style={{ background: '#1a3a6b' }}>
          ← Continue with Lessons
        </Link>
      </div>
    </div>
  );
}
