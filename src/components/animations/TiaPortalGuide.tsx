'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { BLUE, GREEN, INK, LINE, MUTED, ORANGE, buttonStyle, clamp } from './simKit';

/* ═══════════════════════════════════════════════════════════════
   TIA Portal, guided click-through on real screenshots (V18).

   All boxes are [x, y, width, height] in pixels of the 1920 × 991
   screenshots in public/images/simulations/tia-portal.
═══════════════════════════════════════════════════════════════ */

const W = 1920;
const H = 991;
const DIR = '/images/simulations/tia-portal/';

type Box = [number, number, number, number];

type Step = {
  img: string;
  title: string;
  task: string;
  target: Box;
  /** Part of the screen shown when zoomed in: left edge and width. */
  view: [number, number];
  hint: string;
  done: string;
  answer?: string;
  traps?: { box: Box; text: string }[];
};

const STEPS: Step[] = [
  {
    img: '1-properties.webp',
    title: 'Open the PROFINET settings',
    task: 'The CPU is selected in Device view. In the Properties window at the bottom, click PROFINET interface [X1].',
    target: [455, 745, 214, 24],
    view: [446, 740],
    hint: 'Look in the list on the left side of the Properties window.',
    done: 'The folder opens. Ethernet addresses is the page with the IP address.',
    traps: [{ box: [470, 722, 56, 22], text: 'General holds the name and the comment of the CPU, not the IP address.' }],
  },
  {
    img: '2-ethernet.webp',
    title: 'Find the IP address',
    task: 'The IP address is further down on this page. Click the scroll bar on the right edge of the Properties window.',
    target: [1541, 720, 28, 236],
    view: [830, 740],
    hint: 'The scroll bar is the narrow grey strip on the right edge of the Properties window.',
    done: 'A new CPU starts with 192.168.0.1.',
    traps: [{ box: [968, 860, 210, 26], text: 'Add new subnet is used later, to join several devices. First set the address.' }],
  },
  {
    img: '3-ip-default.webp',
    title: 'Set the IP address',
    task: 'Your network plan gives this PLC the address 192.168.0.10. Type it below and press Enter.',
    target: [1131, 721, 175, 24],
    view: [830, 740],
    hint: 'Four numbers with dots between them: 192.168.0.10',
    done: 'PLC and PC now share the network 192.168.0 and have different last numbers.',
    answer: '192.168.0.10',
  },
  {
    img: '4-ip-set.webp',
    title: 'Go to the program',
    task: 'The address is set. In the Project tree on the left, open the folder Program blocks.',
    target: [76, 331, 320, 24],
    view: [0, 620],
    hint: 'Program blocks is below Device configuration and Online & diagnostics.',
    done: 'The folder contains Main [OB1] and a data block.',
    traps: [
      { box: [76, 283, 320, 24], text: 'Device configuration is the page you are on now.' },
      { box: [76, 402, 320, 24], text: 'PLC tags holds the names of the inputs and outputs, not the program.' },
    ],
  },
  {
    img: '5-tree-open.webp',
    title: 'Open the main program',
    task: 'Open Main [OB1]. The CPU runs this block in every cycle.',
    target: [98, 477, 298, 23],
    view: [0, 620],
    hint: 'Main [OB1] has a purple icon.',
    done: 'The program editor opens. Network 1 starts and stops the conveyor motor.',
    traps: [
      { box: [98, 453, 298, 23], text: 'Add new block creates another block. The program is already in Main [OB1].' },
      { box: [98, 501, 298, 23], text: 'Line_Data [DB1] stores values. It contains no program.' },
    ],
  },
  {
    img: '6-main-ob1.webp',
    title: 'Select the PLC',
    task: 'Before compiling, select what to compile: click the station PLC_FillingStation in the Project tree.',
    target: [54, 259, 342, 24],
    view: [0, 620],
    hint: 'The station is the bold line PLC_FillingStation [CPU 1214C DC/DC/DC].',
    done: 'The station is selected, so the whole PLC program will be compiled.',
    traps: [{ box: [98, 477, 298, 23], text: 'This would compile only the block Main. Select the whole station.' }],
  },
  {
    img: '7-station-selected.webp',
    title: 'Compile',
    task: 'Click Compile in the toolbar at the top. It is the first icon to the left of the download arrow.',
    target: [453, 33, 27, 27],
    view: [330, 480],
    hint: 'The icon shows a small page with 0 and 1. It is left of the icon with the arrow pointing down.',
    done: 'Compiling finished with 0 errors and 0 warnings. The program is ready to be downloaded.',
    traps: [
      { box: [482, 33, 28, 27], text: 'This is Download. Compile first, so that you see the errors before the PLC gets the program.' },
      { box: [512, 33, 28, 27], text: 'This is Upload. It reads the program from the PLC.' },
      { box: [606, 33, 96, 27], text: 'Go online connects to the PLC. Compile first.' },
    ],
  },
];

const RESULT = { img: '8-compiled.webp', view: [446, 760] as [number, number], box: [448, 750, 1100, 196] as Box };

const inside = ([x, y, w, h]: Box, px: number, py: number, pad = 0) =>
  px >= x - pad && px <= x + w + pad && py >= y - pad && py <= y + h + pad;

function ipFeedback(value: string): string {
  const parts = value.trim().split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) {
    return 'An IP address has four numbers from 0 to 255 with dots between them.';
  }
  if (parts.slice(0, 3).join('.') !== '192.168.0') {
    return 'The first three numbers must be 192.168.0, the network of the PC. Otherwise the PC does not find the PLC.';
  }
  return 'This address is in the right network, but the network plan gives this PLC the number 10.';
}

export default function TiaPortalGuide() {
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [message, setMessage] = useState('');
  const [shown, setShown] = useState(false);
  const [ip, setIp] = useState('');
  const [layout, setLayout] = useState({ narrow: false, touch: false });
  const [zoom, setZoom] = useState<boolean | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () =>
      setLayout({ narrow: el.clientWidth < 640, touch: window.matchMedia('(pointer: coarse)').matches });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const finished = index >= STEPS.length;
  const step = finished ? null : STEPS[index];
  const img = step ? step.img : RESULT.img;
  const mark = step ? step.target : RESULT.box;
  const zoomed = zoom ?? (layout.narrow || layout.touch);

  // Zoomed in, the picture shows the part of the screen that the step needs.
  const aspect = layout.narrow ? 4 / 3 : W / H;
  const [vx, vw] = zoomed ? (step ?? RESULT).view : [0, W];
  const vh = zoomed ? vw / aspect : H;
  const vy = zoomed ? clamp(mark[1] + mark[3] / 2 - vh / 2, 0, H - vh) : 0;

  // A phone held sideways is low, so the deck shrinks the simulation:
  // equal halves and larger text keep the instructions readable.
  const sideBySide = layout.touch && !layout.narrow;

  const go = (next: number) => {
    setIndex(next);
    setMisses(0);
    setShown(false);
    setIp('');
  };
  const advance = () => {
    if (!step) return;
    setMessage(step.done);
    go(index + 1);
  };
  const miss = (text: string) => {
    setMessage(text);
    setMisses((n) => n + 1);
    if (misses >= 1) setShown(true);
  };

  const onPick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!step) return;
    const m = e.currentTarget.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    if (step.answer) {
      setMessage('Type the address in the field next to the picture.');
      return;
    }
    if (inside(step.target, p.x, p.y)) return advance();
    const trap = step.traps?.find((t) => inside(t.box, p.x, p.y));
    if (trap) return miss(trap.text);
    if (inside(step.target, p.x, p.y, 6)) return advance();
    miss(step.hint);
  };

  const onIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (step && ip.trim() === step.answer) advance();
    else miss(ipFeedback(ip));
  };

  return (
    <div ref={root} style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'flex-start', color: INK }}>
      <div style={{ flex: sideBySide ? '1 1 0' : '3 1 440px', minWidth: 0 }}>
        <svg
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          onClick={onPick}
          role="group"
          aria-label={`TIA Portal screen: ${step ? step.title : 'compile result'}`}
          style={{ display: 'block', width: '100%', height: 'auto', border: `1px solid ${LINE}`, borderRadius: '4px', cursor: step ? 'pointer' : 'default', touchAction: 'manipulation' }}
        >
          <image href={asset(DIR + img)} width={W} height={H} />
          {(shown || finished || step?.answer) && (
            <rect x={mark[0] - 3} y={mark[1] - 3} width={mark[2] + 6} height={mark[3] + 6} rx={3} fill="none"
              stroke={finished ? GREEN : ORANGE} strokeWidth={Math.max(3, vw / 320)} pointerEvents="none" />
          )}
        </svg>
        {/* the next screens are loaded ahead, so that a click answers at once */}
        <div hidden>
          {[STEPS[index + 1]?.img, index >= STEPS.length - 2 ? RESULT.img : undefined].map((s) =>
            // eslint-disable-next-line @next/next/no-img-element
            s ? <img key={s} src={asset(DIR + s)} alt="" loading="eager" /> : null,
          )}
        </div>
      </div>

      <section style={{ zoom: sideBySide ? 1.5 : 1, flex: sideBySide ? '1 1 0' : '1 1 260px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', gap: '4px' }} aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.img} style={{ flex: 1, height: '5px', background: i < index ? GREEN : i === index ? BLUE : LINE }} />
          ))}
        </div>
        <div>
          <div style={{ fontSize: '13px', color: MUTED }}>{step ? `Step ${index + 1} of ${STEPS.length}` : 'Finished'}</div>
          <h3 style={{ margin: '2px 0 4px', fontSize: '18px', fontWeight: 700 }}>{step ? step.title : 'The project is ready to download'}</h3>
          <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.5 }}>
            {step
              ? step.task
              : 'You set the IP address, opened the program and compiled it. The Info window shows the result for each block.'}
          </p>
        </div>

        {step?.answer && (
          <form onSubmit={onIp} style={{ display: 'flex', gap: '8px' }}>
            <input
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              aria-label="IP address"
              placeholder="IP address"
              inputMode="decimal"
              autoComplete="off"
              style={{ flex: 1, minWidth: 0, padding: '9px 10px', border: `1px solid ${LINE}`, borderRadius: '6px', fontSize: '16px' }}
            />
            <button type="submit" style={{ ...buttonStyle, background: BLUE, color: '#fff', borderColor: BLUE }}>Enter</button>
          </form>
        )}

        <p aria-live="polite" style={{ margin: 0, minHeight: '66px', fontSize: '14.5px', lineHeight: 1.5, color: misses ? ORANGE : GREEN }}>{message}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {step && !step.answer && (
            <button type="button" style={buttonStyle} onClick={() => (shown ? advance() : setShown(true))}>
              {shown ? 'Do this step for me' : 'Show me where'}
            </button>
          )}
          <button type="button" style={buttonStyle} onClick={() => setZoom(!zoomed)}>{zoomed ? 'Whole screen' : 'Zoom in'}</button>
          {index > 0 && (
            <button type="button" style={buttonStyle} onClick={() => { setMessage(''); go(0); }}>Start again</button>
          )}
        </div>
      </section>
    </div>
  );
}
