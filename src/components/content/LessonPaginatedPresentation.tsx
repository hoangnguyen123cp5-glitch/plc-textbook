'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { asset } from '@/lib/asset';
import TeX from '@/components/ui/TeX';
import { markLessonComplete } from '@/lib/progress';
import { PIDVisualizer } from '@/components/animations/LessonAnimationsNew';
import {
  IconChevronLeft,
  IconChevronRight,
  IconList,
  IconMaximize2,
  IconMinimize2,
  IconX,
  IconCheck,
} from '@/components/ui/TechnicalIcons';

interface Props {
  lesson: {
    id: number;
    slug: string;
    title: string;
    description: string;
    course: string;
    session: number;
    lab: string;
    clo: string;
    color: string;
    icon: string;
    durationMinutes: number;
    totalTopics: number;
    topics?: { slug: string }[];
  };
  content?: {
    overview: string;
    objectives: string[];
    review?: string[];
  };
  prevLesson?: { slug: string; title: string };
  nextLesson?: { slug: string; title: string };
}

// 19 Semantically Structured Engineering Slides for "Closed-Loop Control with PID"
const PAGES_METADATA = [
  { id: 0, title: 'Lesson Overview & Contents', shortTitle: '01. Overview', category: 'CHAPTER OVERVIEW' },
  { id: 1, title: 'Course Learning Outcome (CLO G3)', shortTitle: '02. Learning outcome', category: 'LEARNING OUTCOME' },
  { id: 2, title: 'Learning Objectives (Part 1: Theory)', shortTitle: '03. Objectives (1)', category: 'LEARNING OBJECTIVES' },
  { id: 3, title: 'Learning Objectives (Part 2: Engineering)', shortTitle: '04. Objectives (2)', category: 'LEARNING OBJECTIVES' },
  { id: 4, title: 'Closed-Loop Control with Negative Feedback', shortTitle: '05. Closed loop', category: 'CONTROL PRINCIPLE' },
  { id: 5, title: 'System Block Diagram to ISA-5.1', shortTitle: '06. Block diagram', category: 'SYSTEM DIAGRAM' },
  { id: 6, title: 'Continuous PID Mathematical Model', shortTitle: '07. PID formula', category: 'MATHEMATICAL MODEL' },
  { id: 7, title: 'Discretisation & Cyclic Interrupt OB30', shortTitle: '08. Discretisation', category: 'REAL-TIME EXECUTION' },
  { id: 8, title: 'The Siemens PID_Compact Technology Object', shortTitle: '09. PID_Compact', category: 'SOFTWARE STRUCTURE' },
  { id: 9, title: 'Signal Interface: Input vs Input_PER', shortTitle: '10. Analog signals', category: 'WIRING PRACTICE' },
  { id: 10, title: 'Integral Windup & Anti-Windup Clamping', shortTitle: '11. Anti-Windup', category: 'SATURATION PROTECTION' },
  { id: 11, title: 'Auto-Tuning: Pre-Tuning & Fine-Tuning', shortTitle: '12. Auto-tuning', category: 'AUTOMATIC TUNING' },
  { id: 12, title: 'Manual Mode & Bumpless Transfer', shortTitle: '13. Bumpless Transfer', category: 'SAFE OPERATION' },
  { id: 13, title: 'Plant Case: Steel Heat-Treatment Furnace at 850°C', shortTitle: '14. Furnace case', category: 'PLANT APPLICATION' },
  { id: 14, title: 'Interactive PID Lab Bench', shortTitle: '15. Lab bench', category: 'SIMULATION PRACTICE' },
  { id: 15, title: 'Fault Diagnosis Matrix & Troubleshooting', shortTitle: '16. Fault diagnosis', category: 'TROUBLESHOOTING' },
  { id: 16, title: 'Review Questions (Part 1: Questions 01–04)', shortTitle: '17. Review (1)', category: 'REVIEW QUESTIONS' },
  { id: 17, title: 'Review Questions (Part 2: Questions 05–07)', shortTitle: '18. Review (2)', category: 'REVIEW QUESTIONS' },
  { id: 18, title: 'Chapter Summary & Next Steps', shortTitle: '19. Summary', category: 'LESSON SUMMARY' },
];

// Structured Lecturer Speaking Notes for All 19 Slides
const SPEAKER_NOTES: Record<number, { cue: string; focus: string; formula?: string; tip: string }> = {
  0: {
    cue: 'Introduce the structure of the 19 in-depth slides on closed-loop PID control with the Siemens S7-1200 PLC.',
    focus: 'Outline the path from the continuous theoretical model, through real-time discretisation, to the PID_Compact technology object.',
    tip: 'Remind students to note down the parameters Kp, Ti, Td and the sampling time Ts.',
  },
  1: {
    cue: 'Stress learning outcome CLO G3, in line with ABET / CDIO accreditation for Control Engineering programmes.',
    focus: 'The ability to model, design the algorithm and configure real-time execution on an industrial PLC.',
    tip: 'Make sure students know what is required for an A grade in the lab exercise.',
  },
  2: {
    cue: 'Theory objective: master the continuous transfer function, the role of each of the P, I and D terms, and negative feedback.',
    focus: 'Analyse the control error e(t) = SP(t) - PV(t) and the effect of the load disturbance d(t).',
    formula: 'e(t) = SP(t) - PV(t)',
    tip: 'Draw the negative feedback loop on the board so students can locate the signal paths.',
  },
  3: {
    cue: 'Engineering objective: configure the PID_Compact technology object in TIA Portal V19 and assign cyclic interrupt OB30.',
    focus: 'Use the Input_PER input (WORD code 0..27648) to reduce the computing load on the CPU.',
    tip: 'Stress that the cyclic interrupt time must never be shorter than the execution time of the algorithm.',
  },
  4: {
    cue: 'Closed-loop architecture with negative feedback: compare its sensitivity with open loop when a load disturbance appears.',
    focus: 'Describe the feedback path, the process dead time and the lag time constant.',
    tip: 'Use driving a car as an example: the eyes judge the distance (sensor), the brain computes (PLC), the foot presses the accelerator or brake (actuator).',
  },
  5: {
    cue: 'ISA-5.1 block diagram: how to read the symbols for instruments and control valves in a plant.',
    focus: 'Distinguish TT (Temperature Transmitter), TIC (Temperature Indicator Controller) and TCV (Temperature Control Valve).',
    tip: 'Point out that a dashed line is a 4–20 mA electrical signal and a line with slashes is a pneumatic signal.',
  },
  6: {
    cue: 'Continuous PID model: analyse the three terms P (acts on the present), I (the past) and D (the future).',
    focus: 'The relation between the gain Kp, the integral time Ti (seconds) and the derivative time Td (seconds).',
    formula: 'u(t) = Kp [ e(t) + (1/Ti) ∫ e(τ)dτ + Td (de(t)/dt) ]',
    tip: 'Explain why raising Kp makes the system faster but more likely to oscillate and become unstable.',
  },
  7: {
    cue: 'Discretising the algorithm: why must PID_Compact be called in cyclic interrupt OB30 and not in OB1?',
    focus: 'OB1 has a variable scan time (jitter); if Ts keeps changing, the digital derivative and integral terms are badly distorted.',
    formula: 'Ts = const (Cyclic Interrupt OB30: 100 ms)',
    tip: 'Ask a check question: what happens if a long FOR loop in OB1 doubles the scan time?',
  },
  8: {
    cue: 'Structure of the Siemens PID_Compact technology block: a standard function block built into the S7-1200 firmware.',
    focus: 'The instance DB stores the full state of the algorithm, the State mode flag and the Error code.',
    tip: 'Show students how to open Technology Objects > Add new object > PID_Compact in TIA Portal.',
  },
  9: {
    cue: 'Analog signal interface: the difference between Input (REAL) and Input_PER (WORD 0..27648).',
    focus: 'Input_PER handles scaling inside the block, saving memory and CPU cycle time.',
    tip: 'When checking the signal, note that 4 mA corresponds to 0 counts and 20 mA to 27648 counts.',
  },
  10: {
    cue: 'Integral windup and the anti-windup mechanism: a vital concept in real control.',
    focus: 'When the valve is fully open at 100% the error remains, so the I term keeps accumulating without limit. The controller cannot recover in time when PV reaches SP.',
    tip: 'Explain the clamping method of PID_Compact (the integral is frozen when u reaches the limit).',
  },
  11: {
    cue: 'Automatic tuning: Pre-Tuning (coarse) and Fine-Tuning (fine).',
    focus: 'Pre-Tuning applies a step and finds the inflection point; Fine-Tuning creates a limit-cycle oscillation to find the stability margin.',
    tip: 'Note: do not run Pre-Tuning while the system is operating under heavy load close to saturation.',
  },
  12: {
    cue: 'Manual mode and bumpless transfer: mechanical protection for valves and motors.',
    focus: 'On switching from Manual to Auto, the integral term is loaded with the current manual output so that u(t) does not jump.',
    tip: 'Recall the risk of breaking a mechanical coupling if the mode change makes the valve jump from 20% to 90% at once.',
  },
  13: {
    cue: 'Plant case: a steel heat-treatment furnace at 850°C. Analyse the 150°C drop when the door is opened to load workpieces.',
    focus: 'PID_Compact detects the growing error e(t) and raises the SCR power to 95% to restore the heat within 45 seconds.',
    tip: 'Link the theoretical formula to the economics: one spoiled batch of steel is a very costly loss.',
  },
  14: {
    cue: 'Interactive lab bench: guide students to work directly with the Kp, Ti and Td sliders.',
    focus: 'Observe the real-time step response and analyse the overshoot and the settling time.',
    tip: 'Let students experiment: reduce Ti towards 0 and watch the system fall into sustained oscillation.',
  },
  15: {
    cue: 'Fault diagnosis matrix: the procedure for the three classic faults of a PID loop in a plant.',
    focus: '1. Slow periodic oscillation (Kp too high or Ti too small); 2. SP is never reached (output saturated); 3. Broken 4–20 mA signal wire.',
    tip: 'Remind students of the 80/20 rule: 80% of PID faults come from sensor wiring and sticking valves, not from the algorithm.',
  },
  16: {
    cue: 'Review questions, part 1: consolidate the core theory of the PID model and the real-time architecture.',
    focus: 'Ask students to answer in class about the role of each term and the reason for choosing interrupt OB30.',
    tip: 'Take 5 minutes to call on students at random to summarise the main points.',
  },
  17: {
    cue: 'Review questions, part 2: consolidate operation, anti-windup and bumpless transfer.',
    focus: 'Make sure students can tell anti-windup and bumpless transfer apart.',
    tip: 'Stress that questions 05 and 07 often appear in the final examination.',
  },
  18: {
    cue: 'Lesson summary: assess how far students have achieved learning outcome CLO G3.',
    focus: 'Review all 19 topics covered and prepare the move to Lesson 11: industrial communication with PROFINET.',
    tip: 'Assign a PID_Compact design exercise in TIA Portal for the course project.',
  },
};

export default function LessonPaginatedPresentation({
  lesson,
  content,
  prevLesson,
  nextLesson,
}: Props) {
  const [currentPage, setCurrentPage] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const totalPages = PAGES_METADATA.length;
  const color = '#0072BD'; // MATLAB primary blue

  const handlePrev = useCallback(() => {
    if (currentPage > 0) setCurrentPage((prev) => prev - 1);
  }, [currentPage]);

  const handleNext = useCallback(() => {
    if (currentPage < totalPages - 1) setCurrentPage((prev) => prev + 1);
  }, [currentPage, totalPages]);

  // Reaching the last page completes the lesson and all of its topics, so the
  // sidebar, stepper and module counts agree with the lesson's "completed" flag.
  const topicSlugsKey = (lesson.topics || []).map((t) => t.slug).join('|');
  useEffect(() => {
    if (currentPage === totalPages - 1) {
      markLessonComplete(lesson.slug, topicSlugsKey ? topicSlugsKey.split('|') : []);
    }
  }, [currentPage, totalPages, lesson.slug, topicSlugsKey]);

  // Auto-hiding navigation bar in presentation/fullscreen mode
  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (isFullscreen) {
      hideTimerRef.current = setTimeout(() => {
        setControlsVisible(false);
      }, 3000);
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onActivity = () => resetHideTimer();
    window.addEventListener('mousemove', onActivity);
    window.addEventListener('keydown', onActivity);
    window.addEventListener('touchstart', onActivity);
    resetHideTimer();
    return () => {
      window.removeEventListener('mousemove', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('touchstart', onActivity);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [resetHideTimer]);

  // Keyboard navigation: PowerPoint standard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || (target as HTMLInputElement)?.type === 'range') {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentPage(totalPages - 1);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setNotesOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setDrawerOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (zoomImage) setZoomImage(null);
        else if (notesOpen) setNotesOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        else if (isFullscreen) {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          setIsFullscreen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, totalPages, zoomImage, drawerOpen, notesOpen, isFullscreen, handleNext, handlePrev]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Slides without written notes show an empty notes panel.
  const activeNote: (typeof SPEAKER_NOTES)[number] | undefined = SPEAKER_NOTES[currentPage];

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        maxWidth: isFullscreen ? '100vw' : '1360px',
        margin: '0 auto',
        height: isFullscreen ? '100vh' : '100%',
        background: '#ffffff',
        borderRadius: isFullscreen ? '0px' : '4px',
        border: isFullscreen ? 'none' : '1px solid #cbd5e1',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        position: isFullscreen ? 'fixed' : 'relative',
        top: isFullscreen ? 0 : 'auto',
        left: isFullscreen ? 0 : 'auto',
        zIndex: isFullscreen ? 9999 : 1,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* ── Top Progress Line ── */}
      <div style={{ height: '3px', width: '100%', background: '#e2e8f0', flexShrink: 0 }}>
        <div
          style={{
            height: '100%',
            width: `${((currentPage + 1) / totalPages) * 100}%`,
            background: color,
            transition: 'width 0.2s ease',
          }}
        />
      </div>

      {/* ── Top Header Bar (Technical MATLAB / Engineering Utility Style) ── */}
      <div
        style={{
          padding: '8px 20px',
          background: '#f8fafc',
          borderBottom: '1px solid #cbd5e1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'nowrap',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        {/* Left: Academic Context */}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: '#475569',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {lesson.course} · LESSON {lesson.id} · {PAGES_METADATA[currentPage].category}
          </div>
          <div
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Lesson {lesson.id}: {lesson.title}
          </div>
        </div>

        {/* Center: Slide Position Indicator (PowerPoint Style) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: '#ffffff',
          padding: '4px 12px',
          borderRadius: '4px',
          border: '1px solid #cbd5e1',
        }}>
          <span style={{
            fontSize: '11.5px',
            fontWeight: 700,
            fontFamily: 'Consolas, monospace',
            color: '#0072BD',
          }}>
            [Slide {String(currentPage + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}]
          </span>
          <span style={{ fontSize: '12px', color: '#64748b' }}>·</span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
            {PAGES_METADATA[currentPage].title}
          </span>
        </div>

        {/* Right: Technical Actions with Consistent Lucide SVG Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {/* Speaker Notes Toggle (Key: N) */}
          <button
            onClick={() => setNotesOpen((prev) => !prev)}
            title="Show or hide the lecturer notes (key: N)"
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              border: notesOpen ? '1px solid #0072BD' : '1px solid #cbd5e1',
              background: notesOpen ? '#eff6ff' : '#ffffff',
              color: notesOpen ? '#0072BD' : '#334155',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>Notes</span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>(N)</span>
          </button>

          {/* Outline Button (Key: M) */}
          <button
            onClick={() => setDrawerOpen(true)}
            title="Open the list of all slides in this lesson (key: M)"
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#0f172a',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <IconList size={14} />
            <span>Contents ({totalPages})</span>
          </button>

          {/* Fullscreen Button (Key: F) */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit full screen (key: F)' : 'Full-screen presentation (key: F)'}
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {isFullscreen ? <IconMinimize2 size={14} /> : <IconMaximize2 size={14} />}
            <span>{isFullscreen ? 'Exit' : 'Full screen'}</span>
          </button>
        </div>
      </div>

      {/* ── Main Content Stage: Exactly 1 Page Displayed at a Time, Zero Scrollbars ── */}
      <div
        style={{
          flex: 1,
          padding: isFullscreen ? '20px 32px 72px 32px' : '16px 24px 60px 24px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        {/* ════════════════════════════════════════════════════════════════════
           PAGE 0: Overview & Course Roadmap
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 0 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                PROGRAMMABLE LOGIC CONTROL WITH THE S7-1200 PLC · IEC 61131-2
              </span>
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', lineHeight: 1.25 }}>
              Lesson {lesson.id}: {lesson.title}
            </h1>
            <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineHeight: 1.5 }}>
              {lesson.description}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  TECHNICAL OVERVIEW:
                </span>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#334155', lineHeight: 1.65 }}>
                  {content?.overview || 'The PID (Proportional-Integral-Derivative) algorithm is the gold standard of industrial process control, used in more than 90% of closed loops in automation. This lesson covers the theory and the practice of configuring PID_Compact on the S7-1200 PLC.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '4px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155' }}>
                  Duration: ~{lesson.durationMinutes} min
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '4px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155' }}>
                  Learning outcome: {lesson.clo}
                </span>
                <span style={{ fontSize: '11px', fontWeight: 600, padding: '4px 8px', borderRadius: '4px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155' }}>
                  Lab: {lesson.lab}
                </span>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
                STRUCTURE OF THE 19 LESSON PAGES:
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px', color: '#334155' }}>
                <div>• <strong>01–04:</strong> Learning outcome (CLO) and detailed learning objectives</div>
                <div>• <strong>05–08:</strong> Closed-loop architecture, block diagram and mathematical model</div>
                <div>• <strong>09–13:</strong> PID_Compact configuration, analog signals and anti-windup</div>
                <div>• <strong>14–16:</strong> The 850°C furnace application, the lab bench and troubleshooting</div>
                <div>• <strong>17–19:</strong> Review questions and chapter summary</div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 1: Course Learning Outcomes (CLO G3)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 1 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              COURSE LEARNING OUTCOMES
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Learning Outcome CLO G3: Continuous Process Control
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(33.333% - 14px)), 1fr))', gap: '14px', alignContent: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>LEVEL 1: UNDERSTANDING</span>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Understand the Closed Loop</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                  Understand the principle of negative feedback and the control error <TeX t={String.raw`e(t) = SP - PV`} />, and distinguish clearly between open-loop and closed-loop control under a changing load.
                </p>
              </div>
              <div style={{ marginTop: '10px', fontSize: '11px', color: '#0072BD', fontWeight: 600 }}>ABET CAC criterion (1)</div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>LEVEL 2: APPLICATION</span>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Program PID_Compact</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                  Configure the PID_Compact technology function block in TIA Portal with confidence, and call it correctly in cyclic interrupt OB30 with a constant sampling time <TeX t={String.raw`T_s = 100\text{ ms}`} />.
                </p>
              </div>
              <div style={{ marginTop: '10px', fontSize: '11px', color: '#0072BD', fontWeight: 600 }}>Practical PLC skills</div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>LEVEL 3: ANALYSIS</span>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Tuning & Diagnosis</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                  Apply the automatic tuning algorithms Pre-Tuning and Fine-Tuning; recognise integral windup and configure clamping to protect the valve.
                </p>
              </div>
              <div style={{ marginTop: '10px', fontSize: '11px', color: '#0072BD', fontWeight: 600 }}>Solving real faults</div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 2: Objectives Part 1 (Theory)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 2 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              LEARNING OBJECTIVES (PART 1: CONTROL THEORY)
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Foundations of Process Control Theory
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(50.000% - 14px)), 1fr))', gap: '14px', alignContent: 'start', margin: '12px 0' }}>
            {[
              {
                id: '01',
                title: 'Negative Feedback Systems',
                desc: 'Analyse how the setpoint (SP) is compared continuously with the process variable (PV) so that the error is removed automatically.',
              },
              {
                id: '02',
                title: 'The Separate Roles of the P, I and D Terms',
                desc: 'The P term acts at once in proportion to the deviation; the I term accumulates the past to remove steady-state error; the D term anticipates the trend to reduce overshoot.',
              },
              {
                id: '03',
                title: 'Integral Windup',
                desc: 'Recognise the risk of mechanical damage when the actuator is at its limit (100%) while the I term keeps accumulating, causing slow recovery and severe overshoot.',
              },
              {
                id: '04',
                title: 'Real-Time Sampling Time',
                desc: 'Understand how the differential equation is discretised and why the sampling time Ts must stay constant in a digital control system.',
              },
            ].map((item) => (
              <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ width: 22, height: 22, borderRadius: '2px', background: '#0072BD', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                    {item.id}
                  </span>
                  <strong style={{ fontSize: '13px', color: '#0f172a' }}>{item.title}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.55, paddingLeft: '30px' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 3: Objectives Part 2 (Engineering Skills)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 3 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              LEARNING OBJECTIVES (PART 2: HARDWARE IMPLEMENTATION & TIA PORTAL)
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Industrial Engineering Skills with the Siemens S7-1200
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(50.000% - 14px)), 1fr))', gap: '14px', alignContent: 'start', margin: '12px 0' }}>
            {[
              {
                id: '05',
                title: 'Configuring the PID_Compact Technology Object',
                desc: 'Create the technology object, configure the physical input and output parameters, set the upper and lower warning limits and connect the signals.',
              },
              {
                id: '06',
                title: 'Organising Cyclic Interrupt OB30',
                desc: 'Set up organisation block OB30 with low latency and never call PID in OB1, so that scan-time distortion is eliminated.',
              },
              {
                id: '07',
                title: 'Handling the Scaled Analog Signal Input_PER',
                desc: 'Wire and process the 4–20 mA sensor current directly through peripheral word %IW64 (%IW66) at 16-bit resolution.',
              },
              {
                id: '08',
                title: 'Running Pre-Tuning & Fine-Tuning',
                desc: 'Use the Commissioning tool of TIA Portal to find the best parameters for the process response, and master bumpless transfer.',
              },
            ].map((item) => (
              <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ width: 22, height: 22, borderRadius: '2px', background: '#0072BD', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                    {item.id}
                  </span>
                  <strong style={{ fontSize: '13px', color: '#0f172a' }}>{item.title}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.55, paddingLeft: '30px' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 4: Closed-Loop Architecture
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 4 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              CONTROL PRINCIPLE · NEGATIVE FEEDBACK ARCHITECTURE
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              The Nature of Closed-Loop Control with Negative Feedback
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  TECHNICAL DEFINITION:
                </span>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#334155', lineHeight: 1.6 }}>
                  A closed-loop control system measures its output (the process variable, PV) and feeds it back to a subtraction point, where it is compared with the setpoint (SP) to compute the error <TeX t={String.raw`e(t) = SP(t) - PV(t)`} />.
                </p>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontFamily: 'Consolas, monospace', fontSize: '12px', color: '#0f172a' }}>
                <div style={{ color: '#0072BD', fontWeight: 700 }}>// Control error equation</div>
                <div>e(t) = SP(t) - PV(t)</div>
                <div style={{ color: '#64748b', marginTop: '4px' }}>// When a load disturbance d(t) appears:</div>
                <div>PV_new = PV_old + d(t) → e(t) changes → u(t) compensates automatically</div>
              </div>

              <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                The basic difference from open loop: an open loop is blind to load changes and parameter drift. A closed loop corrects itself continuously to drive the steady-state error to 0.
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', marginBottom: '10px' }}>
                THE 5 PHYSICAL PARTS OF THE LOOP:
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>1. Setpoint (SP):</strong> The desired target value from the HMI / SCADA.
                </div>
                <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>2. Comparison point (Σ):</strong> The subtraction that computes the error <TeX t={String.raw`e(t) = SP - PV`} />.
                </div>
                <div style={{ padding: '8px 10px', background: '#eff6ff', border: '1px solid #0072BD', borderRadius: '4px', color: '#0072BD', fontWeight: 600 }}>
                  <strong>3. Controller (PLC):</strong> The PID algorithm block working with real numbers in OB30.
                </div>
                <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>4. Actuator:</strong> Pneumatic control valve, VFD drive, SCR thyristor heater controller.
                </div>
                <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>5. Sensor:</strong> PT100 temperature probe or 4–20 mA pressure transmitter sending the signal back.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 5: ISA-5.1 Block Diagram
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 5 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              SYSTEM DIAGRAM · INTERNATIONAL ENGINEERING STANDARD
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Control Loop Block Diagram to ISA-5.1
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div
                onClick={() => setZoomImage('/images/diagrams/pid-block-diagram.jpg')}
                style={{ width: '100%', height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in', background: '#ffffff', borderRadius: '4px', border: '1px solid #cbd5e1', overflow: 'hidden' }}
                title="Click to enlarge the block diagram to full screen"
              >
                <img
                  src={asset('/images/diagrams/pid-block-diagram.jpg')}
                  alt="PID block diagram to ISA-5.1"
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                />
              </div>
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '8px', fontStyle: 'italic' }}>
                Figure 10.1: Block diagram of a closed control loop with setpoint, controller and process
              </span>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                ISA-5.1 SYMBOL CONVENTIONS:
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                <div style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>TT (Temperature Transmitter):</strong> Sensor and transmitter giving a standard 4–20 mA temperature signal.
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>TIC (Temperature Indicator Controller):</strong> Controls and displays the temperature (here the S7-1200 PLC).
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>TY (I/P Converter):</strong> Converts the electrical current signal to pneumatic pressure (current to pressure).
                </div>
                <div style={{ padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                  <strong>TCV (Temperature Control Valve):</strong> Control valve that regulates the flow of the heating medium.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 6: Continuous PID Mathematical Formulation
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 6 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              MATHEMATICAL MODEL · STANDARD CONTINUOUS FORM
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              The Continuous PID Equation
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  IDEAL (STANDARD) FORM OF THE PID EQUATION:
                </span>
                <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '4px 14px', color: '#0f172a', marginBottom: '10px', overflowX: 'auto' }}>
                  <TeX block t={String.raw`u(t) = K_p\left[e(t) + \frac{1}{T_i}\int_0^t e(\tau)\,d\tau + T_d\,\frac{de(t)}{dt}\right]`} />
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Where: <TeX t={String.raw`K_p`} /> is the proportional gain; <TeX t={String.raw`T_i`} /> is the integral time (seconds); <TeX t={String.raw`T_d`} /> is the derivative time (seconds).
                </p>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontSize: '11.5px', color: '#334155' }}>
                <strong>Equivalent parallel form:</strong><br />
                <TeX t={String.raw`u(t) = K_p \cdot e(t) + K_i \cdot \int e(\tau)d\tau + K_d \cdot \frac{de(t)}{dt}`} /> with <TeX t={String.raw`K_i = \frac{K_p}{T_i}`} /> and <TeX t={String.raw`K_d = K_p \cdot T_d`} />.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center' }}>
              <div style={{ background: '#eff6ff', border: '1px solid #0072BD', borderRadius: '4px', padding: '12px' }}>
                <strong style={{ fontSize: '12.5px', color: '#0072BD' }}>P term (Proportional):</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                  Reacts at once to the size of the deviation. Raising <TeX t={String.raw`K_p`} /> shortens the response time, but too high a value causes oscillation and instability.
                </p>
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '4px', padding: '12px' }}>
                <strong style={{ fontSize: '12.5px', color: '#15803d' }}>I term (Integral):</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                  Accumulates the error over time. Removes the steady-state error completely (<TeX t={String.raw`e_{ss} = 0`} />). Reducing <TeX t={String.raw`T_i`} /> removes the error faster.
                </p>
              </div>
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '4px', padding: '12px' }}>
                <strong style={{ fontSize: '12.5px', color: '#b45309' }}>D term (Derivative):</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                  Reacts to the rate of change of the error to slow the rise, damp oscillation and reduce overshoot. Very sensitive to input noise.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 7: Discretization & Cyclic Interrupt OB30
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 7 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              REAL-TIME EXECUTION · DISCRETISING THE ALGORITHM
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Discretising the Equation & Cyclic Interrupt OB30
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  POSITIONAL DISCRETE FORM:
                </span>
                <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '4px 12px', color: '#0f172a', marginBottom: '10px', overflowX: 'auto' }}>
                  <TeX block t={String.raw`u[k] = K_p\,e[k] + \frac{K_p T_s}{T_i}\sum_{i=0}^{k} e[i] + \frac{K_p T_d}{T_s}\bigl(e[k]-e[k-1]\bigr)`} />
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Where: <TeX t={String.raw`k`} /> is the current sample; <TeX t={String.raw`T_s`} /> is the constant sampling time; the integral is approximated by rectangles or trapezoids; the derivative by a backward difference.
                </p>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontSize: '11.5px', color: '#334155' }}>
                <strong>Incremental (velocity) form:</strong><br />
                <TeX t={String.raw`\Delta u[k] = u[k] - u[k-1] = q_0 \cdot e[k] + q_1 \cdot e[k-1] + q_2 \cdot e[k-2]`} />.<br />
                Advantage: avoids a bump when switching from Manual to Auto and naturally limits integral windup.
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase' }}>
                WHY MUST IT BE CALLED IN OB30?
              </div>
              <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                Organisation block OB1 runs with a varying cycle (scan time jitter from a few ms to tens of ms, depending on how much logic is executed). If PID is called in OB1, <TeX t={String.raw`T_s`} /> varies continuously, which leads to:
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11.5px', color: '#b91c1c' }}>
                • The integral error being amplified or reduced irregularly.
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11.5px', color: '#b91c1c' }}>
                • The derivative term producing spikes because the denominator <TeX t={String.raw`\Delta t`} /> is uneven.
              </div>
              <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 600 }}>
                OB30 interrupts the CPU at a fixed, precise period, so <TeX t={String.raw`T_s`} /> stays constant.
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 8: Technology Object Siemens PID_Compact
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 8 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              SOFTWARE STRUCTURE · SIEMENS TIA PORTAL V19
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              The Siemens PID_Compact Technology Object
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(33.333% - 14px)), 1fr))', gap: '14px', alignContent: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>INPUTS</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                  <div>• <strong>Setpoint (REAL):</strong> The desired setpoint value.</div>
                  <div>• <strong>Input (REAL):</strong> The measured value, already scaled (0.0–100.0%).</div>
                  <div>• <strong>Input_PER (WORD):</strong> The value read directly from the analog input (%IW64).</div>
                  <div>• <strong>ManualEnable (BOOL):</strong> Flag that enables manual control.</div>
                  <div>• <strong>ManualValue (REAL):</strong> The output value in manual mode.</div>
                </div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>OUTPUTS</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                  <div>• <strong>Output (REAL):</strong> The normalised control value (0.0–100.0%).</div>
                  <div>• <strong>Output_PER (WORD):</strong> The value written directly to the analog output word (%QW64).</div>
                  <div>• <strong>Output_PWM (BOOL):</strong> Pulse-width modulated signal for a solid-state relay.</div>
                  <div>• <strong>State (INT):</strong> The current operating state (0..4).</div>
                  <div>• <strong>Error (BOOL):</strong> Error flag of the control block.</div>
                </div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>OPERATING MODES (STATE)</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155' }}>
                  <div>• <strong>State = 0 (Inactive):</strong> The block is not operating.</div>
                  <div>• <strong>State = 1 (Pre-Tuning):</strong> Coarse tuning is running.</div>
                  <div>• <strong>State = 2 (Fine-Tuning):</strong> Fine tuning is running.</div>
                  <div>• <strong>State = 3 (Automatic):</strong> Normal automatic closed-loop control.</div>
                  <div>• <strong>State = 4 (Manual):</strong> Direct open-loop control by hand.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 9: Analog Signals: Input vs Input_PER
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 9 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              WIRING PRACTICE & ANALOG SIGNAL HANDLING
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Signal Interface: Input vs Input_PER
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(50.000% - 16px)), 1fr))', gap: '16px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  THE INPUT_PER CHANNEL (RECOMMENDED IN INDUSTRY):
                </span>
                <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontFamily: 'Consolas, monospace', fontSize: '12.5px', color: '#0f172a', marginBottom: '10px' }}>
                  Input_PER := %IW64; // Raw value range: 0..27648
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Reads the raw code directly from the SM1231 ADC module. PID_Compact scales it automatically using the physical range configured for the hardware (for example: 0 counts = 0°C, 27648 counts = 1000°C).
                </p>
              </div>
              <div style={{ padding: '8px 10px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '4px', fontSize: '11.5px', color: '#166534', fontWeight: 600 }}>
                Advantage: no extra NORM_X and SCALE_X instructions, which saves CPU scan time.
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  THE INPUT CHANNEL (A PROCESSED REAL VALUE):
                </span>
                <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontFamily: 'Consolas, monospace', fontSize: '12.5px', color: '#0f172a', marginBottom: '10px' }}>
                  Input := #Temp_Actual; // Real value range: 0.0..1000.0 °C
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Used when the measured value arrives over PROFINET / Modbus TCP, or when it has already been processed by a digital filter such as a moving average before it reaches the controller.
                </p>
              </div>
              <div style={{ padding: '8px 10px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '4px', fontSize: '11.5px', color: '#1d4ed8', fontWeight: 600 }}>
                Note: only one of the two channels (Input or Input_PER) can be selected in the block configuration.
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 10: Anti-Windup & Output Clamping
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 10 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              SATURATION PROTECTION · ANTI-WINDUP CLAMPING
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Integral Windup & the Anti-Windup Clamping Mechanism
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  HOW INTEGRAL WINDUP ARISES:
                </span>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                  When the system starts or the setpoint changes by a large amount, the error <TeX t={String.raw`e(t)`} /> persists. The actuator (valve) quickly reaches its physical maximum (<TeX t={String.raw`u = 100\%`} />). Because the valve cannot open further, the error cannot fall at once. The integral term keeps accumulating and its mathematical value climbs to <TeX t={String.raw`200\%, 500\%`} />.
                </p>
                <div style={{ marginTop: '10px', padding: '8px 10px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11.5px', color: '#b91c1c' }}>
                  Consequence: when PV passes SP, the I term needs a long time to unwind the excess, so the valve stays wide open and causes a very large overshoot that damages the heat-treated product.
                </div>
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  THE SIEMENS CLAMPING (ANTI-WINDUP) SOLUTION:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: '#334155' }}>
                  <div style={{ padding: '8px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px' }}>
                    <strong>1. Check the saturation limits:</strong> Compare the unsaturated control signal <TeX t={String.raw`u_{unsat}`} /> with the upper limit <TeX t={String.raw`U_{max} = 100\%`} /> and the lower limit <TeX t={String.raw`U_{min} = 0\%`} />.
                  </div>
                  <div style={{ padding: '8px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px' }}>
                    <strong>2. Conditional integral freeze:</strong> If <TeX t={String.raw`u \ge U_{max}`} /> and <TeX t={String.raw`e(t) > 0`} /> (the error would increase it further), freeze the integral term so that nothing more is added: <TeX t={String.raw`\frac{d}{dt}I(t) = 0`} />.
                  </div>
                  <div style={{ padding: '8px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px' }}>
                    <strong>3. Immediate release:</strong> As soon as the error changes sign (<TeX t={String.raw`e(t) < 0`} />), the integral term is released at once so that the valve closes in time.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 11: Auto-Tuning: Pre-Tuning & Fine-Tuning
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 11 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              AUTOMATIC TUNING · THE SIEMENS OPTIMISATION ALGORITHMS
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Auto-Tuning: Pre-Tuning vs Fine-Tuning
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(50.000% - 16px)), 1fr))', gap: '16px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase' }}>
                    PRE-TUNING (COARSE / INITIAL TUNING):
                  </span>
                </div>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Process Step-Response Principle</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Used when the system has no initial parameters and is close to its cold equilibrium. The block applies a step change of output power, records the thermal response curve, and determines the dead time (<TeX t={String.raw`L`} />) and the slope at the inflection point (<TeX t={String.raw`R`} />) to calculate the starting parameters <TeX t={String.raw`K_p, T_i, T_d`} />.
                </p>
              </div>
              <div style={{ padding: '8px 10px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11.5px', color: '#0072BD', fontWeight: 600 }}>
                Conditions: an initial error <TeX t={String.raw`|SP - PV| > 30\%`} /> of the range, and a system that is steady.
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase' }}>
                    FINE-TUNING (FINE / OPTIMISING):
                  </span>
                </div>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Relay Limit-Cycle Principle</h3>
                <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                  Used when the system is already running close to the setpoint SP. The algorithm creates a small, amplitude-limited oscillation around the setpoint (a limit cycle) to measure the ultimate period <TeX t={String.raw`T_u`} /> and the response amplitude, and then refines the parameters to remove residual oscillation.
                </p>
              </div>
              <div style={{ padding: '8px 10px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11.5px', color: '#15803d', fontWeight: 600 }}>
                Result: overshoot reduced to &lt; 5% and a shorter settling time.
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 12: Manual Mode & Bumpless Transfer
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 12 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              SAFE OPERATION · CHANGING MODES
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Manual Mode & Bumpless Transfer
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  DEFINITION OF BUMPLESS TRANSFER:
                </span>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#334155', lineHeight: 1.65 }}>
                  Bumpless transfer is a protective mechanism that keeps the control output <TeX t={String.raw`u(t)`} /> continuous and smooth, with no step jump, when the operator switches between Manual and Automatic.
                </p>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px', fontSize: '12px', color: '#0f172a' }}>
                <strong style={{ color: '#b91c1c' }}>What happens WITHOUT bumpless transfer:</strong><br />
                Suppose the valve is held manually at 45%. On switching to Auto with a large error, the PID algorithm could drive <TeX t={String.raw`u`} /> to 90% at once, causing a mechanical shock, a broken valve coupling or a drive overcurrent.
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase' }}>
                HOW PID_COMPACT IMPLEMENTS IT:
              </span>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px', color: '#334155' }}>
                <strong>Auto to Manual:</strong> <TeX t={String.raw`\mathit{ManualValue}`} /> is loaded automatically with the current <TeX t={String.raw`\mathit{Output}`} /> value.
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px', color: '#334155' }}>
                <strong>Manual to Auto:</strong> The integral term <TeX t={String.raw`I(t)`} /> is re-initialised at once to <TeX t={String.raw`\mathit{ManualValue}`} /> minus the proportional part <TeX t={String.raw`K_p \cdot e(t_0)`} />.
              </div>
              <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 600 }}>
                Result: at the switching instant <TeX t={String.raw`t_0`} />, the output <TeX t={String.raw`u(t_0^+) = u(t_0^-)`} />, so the step is exactly 0.
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 13: Factory Case Study: 850°C Annealing Furnace
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 13 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              REAL PLANT APPLICATION · HEAT TREATMENT
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Plant Case: Steel Heat-Treatment Furnace at 850°C
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 20px)), 1fr))', gap: '20px', alignItems: 'start', margin: '14px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  THE PRODUCTION LINE:
                </span>
                <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                  A steel hardening furnace must hold a stable temperature of <TeX t={String.raw`850^\circ\text{C} \pm 2^\circ\text{C}`} />. When an operator opens the door to load a batch of cold workpieces, the temperature drops at once by more than <TeX t={String.raw`150^\circ\text{C}`} />. With open-loop control the workpieces become brittle and crack, which is a very costly loss on every shift.
                </p>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px' }}>
                <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  THE SOLUTION WITH A SIEMENS S7-1200 CPU 1214C:
                </span>
                <div style={{ fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                  An Inconel-sheathed type K thermocouple sends a 4–20 mA signal to the PLC. PID_Compact in interrupt OB30 (100 ms) detects the deviation and raises the SCR thyristor power to 95% after only 2.5 seconds, bringing the temperature back to 850°C within 45 seconds without overshooting beyond 852°C.
                </div>
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                ACTUAL OPERATING PARAMETERS:
              </span>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px' }}>
                • <strong>Setpoint (SP):</strong> 850.0 °C
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px' }}>
                • <strong>Proportional gain Kp:</strong> 4.85
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px' }}>
                • <strong>Integral time Ti:</strong> 42.0 s
              </div>
              <div style={{ padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11.5px' }}>
                • <strong>Derivative time Td:</strong> 8.5 s (with a 0.8 s noise filter)
              </div>
              <div style={{ padding: '8px 10px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '4px', fontSize: '11.5px', color: '#1d4ed8', fontWeight: 600 }}>
                • <strong>Actual overshoot:</strong> &lt; 1.8 °C (meets the requirement of &lt; 2°C)
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 14: Interactive Simulation Bench (PID Visualizer)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 14 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              INTERACTIVE SIMULATION PRACTICE · MATLAB / SIMULINK MODEL
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Interactive Lab Bench: Tuning the PID Step Response
            </h2>
          </div>

          <div style={{ width: '100%', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '10px 0' }}>
            <div style={{ width: '100%' }}>
              <PIDVisualizer />
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 15: Fault Diagnostics & Troubleshooting Matrix
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 15 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              FIELD FAULT DIAGNOSIS · TROUBLESHOOTING
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Fault Diagnosis Matrix for Industrial PID Loops
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(33.333% - 14px)), 1fr))', gap: '14px', alignContent: 'start', margin: '14px 0' }}>
            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>FAULT 1</span>
                <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Sustained Periodic Oscillation</h3>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                  The temperature oscillates as a sine wave around the setpoint and does not die away. Cause: <TeX t={String.raw`K_p`} /> is too high or the integral time <TeX t={String.raw`T_i`} /> is too small, which puts the system at the edge of stability.
                </p>
              </div>
              <div style={{ marginTop: '10px', padding: '6px 8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11px', color: '#0072BD', fontWeight: 600 }}>
                Remedy: reduce Kp by 30–50% or double Ti.
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#b45309', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>FAULT 2</span>
                <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Setpoint Not Reached (Large Offset)</h3>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                  The system settles at 780°C although the setpoint is 850°C. Cause: the supply power is insufficient, the integral term is switched off, or the valve is mechanically limited and cannot open fully.
                </p>
              </div>
              <div style={{ marginTop: '10px', padding: '6px 8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11px', color: '#0072BD', fontWeight: 600 }}>
                Remedy: check the output u and widen OutputUpperLimit.
              </div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>FAULT 3</span>
                <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Broken 4–20 mA Sensor Wire</h3>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#475569', lineHeight: 1.5 }}>
                  PID_Compact reports Error = TRUE and State changes to 0. Cause: the measured current falls below 3.6 mA (the analog signal wire is broken or a terminal screw is loose).
                </p>
              </div>
              <div style={{ marginTop: '10px', padding: '6px 8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '11px', color: '#15803d', fontWeight: 600 }}>
                Remedy: check the loop resistance and replace the TT transmitter.
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 16: Review Questions Part 1 (Questions 01 - 04)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 16 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              END-OF-CHAPTER REVIEW QUESTIONS (PART 1: QUESTIONS 01–04)
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Questions on Theory & Block Structure
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(50.000% - 12px)), 1fr))', gap: '12px', alignContent: 'start', margin: '10px 0' }}>
            {[
              { id: '01', q: 'Explain the separate roles of Kp, Ti and Td in a closed loop.', note: 'P gives speed, I removes steady-state error, D reduces overshoot.' },
              { id: '02', q: 'Why does pure proportional control always leave a steady-state error?', note: 'Because when e = 0 the output u = 0, so the valve closes and cannot hold the load.' },
              { id: '03', q: 'Explain why PID_Compact must be called in OB30 and not in OB1.', note: 'It keeps the sampling time Ts constant, so the difference and the integral are not distorted.' },
              { id: '04', q: 'Distinguish the Input and Input_PER inputs of the PID_Compact block.', note: 'Input_PER takes the WORD code directly from the ADC; Input takes a REAL number.' },
            ].map((item) => (
              <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ fontFamily: 'Consolas, monospace', fontSize: '12px', fontWeight: 700, color: '#0072BD', flexShrink: 0 }}>
                    {item.id}.
                  </span>
                  <div style={{ fontSize: '12.5px', color: '#0f172a', lineHeight: 1.5, fontWeight: 600 }}>
                    {item.q}
                  </div>
                </div>
                <div style={{ marginTop: '8px', fontSize: '11px', color: '#475569', fontStyle: 'italic', borderTop: '1px solid #e2e8f0', paddingTop: '6px' }}>
                  [EXAM FOCUS]: {item.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 17: Review Questions Part 2 (Questions 05 - 07)
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 17 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              END-OF-CHAPTER REVIEW QUESTIONS (PART 2: QUESTIONS 05–07)
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Questions on Operation, Auto-Tuning & Safety
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(240px, calc(33.333% - 12px)), 1fr))', gap: '12px', alignContent: 'start', margin: '10px 0' }}>
            {[
              { id: '05', q: 'What is integral windup and how does it affect the control valve?', note: 'The I term winds up while the actuator is saturated, causing a violent overshoot past the setpoint.' },
              { id: '06', q: 'State the technical difference between Pre-Tuning and Fine-Tuning in TIA Portal.', note: 'Pre-Tuning applies a step to find the inflection point; Fine-Tuning uses a relay oscillation to refine.' },
              { id: '07', q: 'Define bumpless transfer and explain why it is an essential safety feature.', note: 'A smooth change from Manual to Auto: the integral is set from the manual output to avoid mechanical shock.' },
            ].map((item) => (
              <div key={item.id} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: '12px', fontWeight: 700, color: '#0072BD', flexShrink: 0 }}>
                      {item.id}.
                    </span>
                    <div style={{ fontSize: '12px', color: '#0f172a', lineHeight: 1.5, fontWeight: 600 }}>
                      {item.q}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '8px', fontSize: '10.5px', color: '#475569', fontStyle: 'italic', borderTop: '1px solid #e2e8f0', paddingTop: '6px' }}>
                  [EXAM FOCUS]: {item.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
           PAGE 18: Summary & Next Learning Milestones
        ════════════════════════════════════════════════════════════════════ */}
        <div style={{ display: currentPage === 18 ? 'flex' : 'none', flexDirection: 'column', height: '100%' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
              LESSON SUMMARY & COURSE ROADMAP
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Lesson 10 Complete: Closed-Loop Control with PID
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(280px, calc(50% - 18px)), 1fr))', gap: '18px', flex: 1, alignItems: 'stretch', margin: '10px 0' }}>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                  LEARNING OUTCOME VERIFIED (CLO G3):
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                  <div>• Master the continuous and the discrete PID model.</div>
                  <div>• Configure the PID_Compact technology object in TIA Portal with confidence.</div>
                  <div>• Assign cyclic interrupt OB30 correctly and control real-time sampling.</div>
                  <div>• Tune Kp, Ti and Td automatically with Pre-Tuning and Fine-Tuning.</div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '8px 12px', fontSize: '11.5px', color: '#15803d', fontWeight: 700 }}>
                STATUS: ALL {totalPages} LESSON PAGES COMPLETED (100%)
              </div>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '18px 22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase', marginBottom: '6px' }}>
                  NEXT ON THE ROADMAP:
                </div>
                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6, marginBottom: '10px' }}>
                  Move on to <strong>Lesson 11: Communication Protocols</strong> to master the industrial networks PROFINET RT and Modbus RTU on the RS485 port.
                </div>
              </div>

              {nextLesson && (
                <Link
                  href={`/lessons/${nextLesson.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    borderRadius: '4px',
                    background: '#0072BD',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    textDecoration: 'none',
                  }}
                >
                  <span>Go to Lesson 11: {nextLesson.title}</span>
                  <IconChevronRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── PowerPoint Floating Bottom Navigation Bar (Non-Shifting Absolute Overlay in Fullscreen) ── */}
      <div
        style={{
          position: isFullscreen ? 'absolute' : 'relative',
          bottom: isFullscreen ? '16px' : 'auto',
          left: isFullscreen ? '50%' : 'auto',
          transform: isFullscreen ? 'translateX(-50%)' : 'none',
          zIndex: 60,
          opacity: isFullscreen ? (controlsVisible ? 1 : 0) : 1,
          pointerEvents: isFullscreen && !controlsVisible ? 'none' : 'auto',
          transition: 'opacity 0.25s ease',
          background: isFullscreen ? 'rgba(15, 23, 42, 0.92)' : '#f8fafc',
          backdropFilter: isFullscreen ? 'blur(8px)' : 'none',
          color: isFullscreen ? '#ffffff' : '#0f172a',
          border: isFullscreen ? '1px solid rgba(255,255,255,0.15)' : 'none',
          borderTop: isFullscreen ? 'none' : '1px solid #cbd5e1',
          borderRadius: isFullscreen ? '6px' : '0px',
          padding: isFullscreen ? '8px 16px' : '8px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={handlePrev}
          disabled={currentPage === 0}
          style={{
            padding: '5px 12px',
            borderRadius: '4px',
            border: isFullscreen ? '1px solid rgba(255,255,255,0.2)' : '1px solid #cbd5e1',
            background: currentPage === 0 ? (isFullscreen ? 'rgba(255,255,255,0.05)' : '#f1f5f9') : (isFullscreen ? 'rgba(255,255,255,0.15)' : '#ffffff'),
            color: currentPage === 0 ? (isFullscreen ? '#64748b' : '#94a3b8') : (isFullscreen ? '#ffffff' : '#0f172a'),
            fontSize: '11.5px',
            fontWeight: 600,
            cursor: currentPage === 0 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <IconChevronLeft size={14} />
          <span>Previous</span>
        </button>

        {/* Center: Progress Counter & Micro Dots */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: 700, color: isFullscreen ? '#38bdf8' : '#0072BD', fontFamily: 'Consolas, monospace' }}>
            Page {String(currentPage + 1).padStart(2, '0')} / {totalPages}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx)}
                title={`Go to page ${idx + 1}: ${PAGES_METADATA[idx].shortTitle}`}
                style={{
                  width: idx === currentPage ? 14 : 3,
                  height: 4,
                  borderRadius: '1px',
                  border: 'none',
                  background: idx === currentPage ? (isFullscreen ? '#38bdf8' : color) : (isFullscreen ? 'rgba(255,255,255,0.3)' : '#cbd5e1'),
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'width 0.15s ease',
                }}
              />
            ))}
          </div>
        </div>

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages - 1}
          style={{
            padding: '5px 14px',
            borderRadius: '4px',
            border: 'none',
            background: currentPage === totalPages - 1 ? (isFullscreen ? 'rgba(255,255,255,0.1)' : '#cbd5e1') : color,
            color: '#ffffff',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: currentPage === totalPages - 1 ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>Next</span>
          <IconChevronRight size={14} />
        </button>
      </div>

      {/* ── Table of Contents Drawer Modal (MATLAB Clean Technical Tree) ── */}
      {drawerOpen && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '320px',
            height: '100%',
            background: '#ffffff',
            borderRight: '1px solid #cbd5e1',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid #cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#f8fafc',
            }}
          >
            <div>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#0072BD', textTransform: 'uppercase' }}>
                SLIDE CONTENTS
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0f172a' }}>
                {totalPages} Content Pages
              </div>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#64748b',
                display: 'flex',
                padding: '4px',
              }}
            >
              <IconX size={16} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
            {PAGES_METADATA.map((page, idx) => {
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => {
                    setCurrentPage(page.id);
                    setDrawerOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '4px',
                    border: isActive ? '1px solid #0072BD' : '1px solid transparent',
                    background: isActive ? '#eff6ff' : 'transparent',
                    color: isActive ? '#0072BD' : '#334155',
                    fontSize: '12px',
                    fontWeight: isActive ? 700 : 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '3px',
                  }}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '2px',
                      background: isActive ? '#0072BD' : '#e2e8f0',
                      color: isActive ? '#ffffff' : '#64748b',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div>{page.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Speaker Notes Drawer (Ghi chú giảng viên - Key: N) ── */}
      {notesOpen && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '360px',
            height: '100%',
            background: '#ffffff',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid #cbd5e1',
          }}
        >
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0072BD' }}>Lecturer notes</div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>Slide {currentPage + 1}: {PAGES_METADATA[currentPage].shortTitle}</div>
            </div>
            <button
              onClick={() => setNotesOpen(false)}
              aria-label="Close"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
            >
              <IconX size={16} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {activeNote && (
            <>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0072BD', marginBottom: '6px' }}>
                Speaking cue
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                {activeNote.cue}
              </p>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                Key points
              </div>
              <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.55 }}>
                {activeNote.focus}
              </div>
            </div>

            {activeNote.formula && (
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '12px 14px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1e40af', marginBottom: '4px' }}>
                  Key formula
                </div>
                <div style={{ fontFamily: 'Consolas, monospace', fontSize: '12px', fontWeight: 700, color: '#1e3a8a' }}>
                  {activeNote.formula}
                </div>
              </div>
            )}

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Teaching tip
              </div>
              <div style={{ fontSize: '11.5px', color: '#334155', lineHeight: 1.5 }}>
                {activeNote.tip}
              </div>
            </div>
            </>
            )}

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                Keyboard shortcuts
              </div>
              <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.6 }}>
                <div>• <strong>Space / →:</strong> Next slide</div>
                <div>• <strong>←:</strong> Previous slide</div>
                <div>• <strong>Home / End:</strong> First / last slide</div>
                <div>• <strong>F:</strong> Full screen on / off</div>
                <div>• <strong>N:</strong> Show / hide these notes</div>
                <div>• <strong>M:</strong> Open the slide contents</div>
                <div>• <strong>Esc:</strong> Close the window / leave full screen</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Lightbox Zoom Modal ── */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '92vh',
              background: '#ffffff',
              borderRadius: '4px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
              <button
                onClick={() => setZoomImage(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  color: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Close (Esc)
                <IconX size={14} />
              </button>
            </div>
            <img
              src={asset(zoomImage)}
              alt="Enlarged technical diagram"
              style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
