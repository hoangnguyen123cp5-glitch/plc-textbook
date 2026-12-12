/* Automatic grading for ladder programs.
   A task is checked by running the student's program on the same scan cycle
   as the simulator, driving the inputs step by step and comparing the outputs.
   Everything here runs in the browser: there is no server, so a result file
   carries the submitted programs and is graded again when a teacher opens it. */

import { scan, DEFAULT_NAMES, type Network, type Sim } from './ladderCore';

export interface Step {
  say: string;
  set?: Record<string, boolean>;
  /** Time that passes after the inputs change, in ms (default 300). */
  wait?: number;
  expect?: Record<string, boolean>;
  expectWord?: Record<string, number>;
}
export interface Case { name: string; steps: Step[] }
export interface Task { id: string; title: string; level: 1 | 2 | 3; points: number; brief: string[]; cases: Case[] }
export interface CaseResult { name: string; pass: boolean; detail?: string }
export interface GradeResult { taskId: string; cases: CaseResult[]; passed: number; score: number; max: number }

const SCAN_MS = 100;
const label = (tag: string) => `${DEFAULT_NAMES[tag] || tag} (%${tag})`;

export function gradeTask(nets: Network[], task: Task): GradeResult {
  const cases: CaseResult[] = task.cases.map(c => {
    let sim: Sim = { vals: {}, st: {}, words: {} };
    for (const s of c.steps) {
      if (s.set) sim = { ...sim, vals: { ...sim.vals, ...s.set } };
      const n = Math.max(2, Math.round((s.wait ?? 300) / SCAN_MS));
      for (let i = 0; i < n; i++) sim = scan(sim, nets, SCAN_MS);
      for (const [tag, want] of Object.entries(s.expect || {})) {
        if (!!sim.vals[tag] !== want) return { name: c.name, pass: false, detail: `After “${s.say}”: ${label(tag)} should be ${want ? 'ON' : 'OFF'} but is ${want ? 'OFF' : 'ON'}.` };
      }
      for (const [tag, want] of Object.entries(s.expectWord || {})) {
        const got = sim.words?.[tag] ?? 0;
        if (got !== want) return { name: c.name, pass: false, detail: `After “${s.say}”: ${label(tag)} should be ${want} but is ${got}.` };
      }
    }
    return { name: c.name, pass: true };
  });
  const passed = cases.filter(c => c.pass).length;
  return { taskId: task.id, cases, passed, max: task.points, score: Math.round((task.points * passed) / cases.length) };
}

/* ── Step helpers ─────────────────────────────────────────────────────── */
const on = (tag: string, say: string, extra: Partial<Step> = {}): Step => ({ say, set: { [tag]: true }, ...extra });
const off = (tag: string, say: string, extra: Partial<Step> = {}): Step => ({ say, set: { [tag]: false }, ...extra });
const press = (tag: string, name: string, extra: Partial<Step> = {}): Step[] => [on(tag, `press ${name}`), off(tag, `release ${name}`, extra)];
const pause = (ms: number, say: string, extra: Partial<Step> = {}): Step => ({ say, wait: ms, ...extra });

/** All tasks. k (3, 4 or 5) sets the delay in seconds and the batch size, so neighbours can get different numbers. */
export function buildTasks(k: number): Task[] {
  const sec = k * 1000;
  const products = (n: number): Step[] => Array.from({ length: n }, (_, i) => press('I0.2', `Sensor_1 (product ${i + 1})`)).flat();
  const starts = (n: number): Step[] => Array.from({ length: n }, (_, i) => press('I0.0', `Start_PB (press ${i + 1})`)).flat();
  return [
    {
      id: 'logic-gates', title: 'AND and OR', level: 1, points: 10,
      brief: [
        'Run_Lamp (%Q0.1) is on only while Start_PB (%I0.0) AND Switch_1 (%I0.3) are both on.',
        'Alarm_Lamp (%Q0.3) is on while Sensor_1 (%I0.2) OR Switch_1 (%I0.3) is on.',
      ],
      cases: [
        { name: 'AND: both inputs are needed', steps: [on('I0.0', 'Start_PB on', { expect: { 'Q0.1': false } }), on('I0.3', 'Switch_1 on as well', { expect: { 'Q0.1': true } }), off('I0.0', 'Start_PB off', { expect: { 'Q0.1': false } })] },
        { name: 'OR: either input is enough', steps: [on('I0.2', 'Sensor_1 on', { expect: { 'Q0.3': true } }), off('I0.2', 'Sensor_1 off', { expect: { 'Q0.3': false } }), on('I0.3', 'Switch_1 on', { expect: { 'Q0.3': true } })] },
        { name: 'The two lamps are independent', steps: [on('I0.2', 'only Sensor_1 on', { expect: { 'Q0.3': true, 'Q0.1': false } })] },
      ],
    },
    {
      id: 'start-stop', title: 'Motor start-stop', level: 1, points: 10,
      brief: [
        'A short press of Start_PB (%I0.0) starts Motor_Q (%Q0.0); the motor keeps running after the button is released.',
        'Stop_PB (%I0.1) stops the motor.',
        'If both buttons are pressed together, the motor must be off.',
      ],
      cases: [
        { name: 'The motor latches', steps: [on('I0.0', 'press Start_PB', { expect: { 'Q0.0': true } }), off('I0.0', 'release Start_PB', { expect: { 'Q0.0': true } })] },
        { name: 'Stop_PB stops it, and it can start again', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), on('I0.1', 'press Stop_PB', { expect: { 'Q0.0': false } }), off('I0.1', 'release Stop_PB', { expect: { 'Q0.0': false } }), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } })] },
        { name: 'Stop has priority', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), { say: 'hold Start_PB and Stop_PB together', set: { 'I0.0': true, 'I0.1': true }, expect: { 'Q0.0': false } }] },
      ],
    },
    {
      id: 'status-lamps', title: 'Start-stop with status lamps', level: 1, points: 10,
      brief: [
        'Start_PB (%I0.0) starts and Stop_PB (%I0.1) stops Motor_Q (%Q0.0), with latching.',
        'Run_Lamp (%Q0.1) is on while the motor runs.',
        'Alarm_Lamp (%Q0.3) is used as a “stopped” lamp: it is on whenever the motor is not running.',
      ],
      cases: [
        { name: 'At rest only the “stopped” lamp is on', steps: [pause(300, 'power on, nothing pressed', { expect: { 'Q0.0': false, 'Q0.1': false, 'Q0.3': true } })] },
        { name: 'Running', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true, 'Q0.1': true, 'Q0.3': false } })] },
        { name: 'Stopped again', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), ...press('I0.1', 'Stop_PB', { expect: { 'Q0.0': false, 'Q0.1': false, 'Q0.3': true } })] },
      ],
    },
    {
      id: 'interlock', title: 'Forward / reverse interlock', level: 2, points: 10,
      brief: [
        'Motor_Q (%Q0.0) is “forward”: a pulse on Start_PB (%I0.0) starts it, with latching.',
        'Valve_1 (%Q0.2) is “reverse”: a pulse on Sensor_1 (%I0.2) starts it, with latching.',
        'Stop_PB (%I0.1) switches both off.',
        'The two outputs must never be on together. To change direction the operator must press Stop_PB first.',
      ],
      cases: [
        { name: 'Forward latches', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true, 'Q0.2': false } })] },
        { name: 'Reverse latches', steps: [...press('I0.2', 'Sensor_1', { expect: { 'Q0.2': true, 'Q0.0': false } })] },
        { name: 'Reverse is blocked while forward runs', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), ...press('I0.2', 'Sensor_1', { expect: { 'Q0.0': true, 'Q0.2': false } })] },
        { name: 'Forward is blocked while reverse runs', steps: [...press('I0.2', 'Sensor_1', { expect: { 'Q0.2': true } }), ...press('I0.0', 'Start_PB', { expect: { 'Q0.2': true, 'Q0.0': false } })] },
        { name: 'Stop, then the other direction', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), ...press('I0.1', 'Stop_PB', { expect: { 'Q0.0': false, 'Q0.2': false } }), ...press('I0.2', 'Sensor_1', { expect: { 'Q0.2': true, 'Q0.0': false } })] },
      ],
    },
    {
      id: 'enable-two-places', title: 'Two start points with an enable switch', level: 2, points: 10,
      brief: [
        'Motor_Q (%Q0.0) can be started from two places: a pulse on Start_PB (%I0.0) or a pulse on Sensor_1 (%I0.2). It latches.',
        'Starting is possible only while the enable switch Switch_1 (%I0.3) is on.',
        'Stop_PB (%I0.1) stops the motor. Switching Switch_1 off also stops it, and the motor must not restart by itself when Switch_1 comes back.',
      ],
      cases: [
        { name: 'Start from the first place', steps: [on('I0.3', 'Switch_1 on'), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } })] },
        { name: 'Start from the second place', steps: [on('I0.3', 'Switch_1 on'), ...press('I0.2', 'Sensor_1', { expect: { 'Q0.0': true } })] },
        { name: 'No start without the enable switch', steps: [...press('I0.0', 'Start_PB with Switch_1 off', { expect: { 'Q0.0': false } }), on('I0.3', 'Switch_1 on', { expect: { 'Q0.0': false } }), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } })] },
        { name: 'Losing the enable stops the motor for good', steps: [on('I0.3', 'Switch_1 on'), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), off('I0.3', 'Switch_1 off', { expect: { 'Q0.0': false } }), on('I0.3', 'Switch_1 on again', { expect: { 'Q0.0': false } })] },
        { name: 'Stop_PB stops the motor', steps: [on('I0.3', 'Switch_1 on'), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true } }), ...press('I0.1', 'Stop_PB', { expect: { 'Q0.0': false } })] },
      ],
    },
    {
      id: 'delayed-start', title: `Delayed start (${k} s)`, level: 2, points: 10,
      brief: [
        'A pulse on Start_PB (%I0.0) stores a run request. Run_Lamp (%Q0.1) comes on at once.',
        `Motor_Q (%Q0.0) starts ${k} seconds after the request.`,
        'Stop_PB (%I0.1) cancels the request: lamp and motor go off, and the next start waits the full time again.',
      ],
      cases: [
        { name: 'The lamp is immediate, the motor is not', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.1': true, 'Q0.0': false } })] },
        { name: `The motor starts after ${k} s`, steps: [...press('I0.0', 'Start_PB'), pause(sec - 1300, `wait until just before ${k} s`, { expect: { 'Q0.0': false, 'Q0.1': true } }), pause(1400, `wait until just after ${k} s`, { expect: { 'Q0.0': true, 'Q0.1': true } })] },
        { name: 'Stop_PB cancels a pending start', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.1': true } }), ...press('I0.1', 'Stop_PB', { expect: { 'Q0.1': false, 'Q0.0': false } }), pause(sec + 500, 'wait longer than the delay', { expect: { 'Q0.0': false } })] },
        { name: 'A new start waits the full time again', steps: [...press('I0.0', 'Start_PB'), pause(sec + 500, 'wait for the motor', { expect: { 'Q0.0': true } }), ...press('I0.1', 'Stop_PB', { expect: { 'Q0.0': false } }), ...press('I0.0', 'Start_PB', { expect: { 'Q0.1': true, 'Q0.0': false } })] },
      ],
    },
    {
      id: 'run-on-fan', title: `Fan with ${k} s run-on`, level: 2, points: 10,
      brief: [
        'Valve_1 (%Q0.2) drives a cooling fan. The fan runs as soon as Switch_1 (%I0.3) is on.',
        `After Switch_1 is switched off, the fan keeps running for ${k} more seconds and then stops.`,
      ],
      cases: [
        { name: 'The fan starts at once', steps: [pause(300, 'power on', { expect: { 'Q0.2': false } }), on('I0.3', 'Switch_1 on', { expect: { 'Q0.2': true } })] },
        { name: `The fan runs on for ${k} s`, steps: [on('I0.3', 'Switch_1 on'), off('I0.3', 'Switch_1 off', { expect: { 'Q0.2': true } }), pause(sec - 1000, `wait until just before ${k} s`, { expect: { 'Q0.2': true } }), pause(1500, `wait until just after ${k} s`, { expect: { 'Q0.2': false } })] },
        { name: 'Switching on again restarts the run-on time', steps: [on('I0.3', 'Switch_1 on'), off('I0.3', 'Switch_1 off'), pause(1000, 'wait 1 s'), on('I0.3', 'Switch_1 on again', { expect: { 'Q0.2': true } }), off('I0.3', 'Switch_1 off'), pause(sec - 1000, `wait until just before ${k} s`, { expect: { 'Q0.2': true } })] },
      ],
    },
    {
      id: 'batch-counter', title: `Batch of ${k} products`, level: 3, points: 10,
      brief: [
        'Start_PB (%I0.0) starts and Stop_PB (%I0.1) stops the conveyor Motor_Q (%Q0.0), with latching.',
        `Each pulse of Sensor_1 (%I0.2) is one product. After ${k} products the conveyor stops by itself and Alarm_Lamp (%Q0.3) comes on.`,
        'A product that stays in front of the sensor counts once.',
        'Switch_1 (%I0.3) resets the count and the lamp; after that the conveyor can be started again.',
      ],
      cases: [
        { name: 'The conveyor starts', steps: [...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true, 'Q0.3': false } })] },
        { name: `It stops after ${k} products`, steps: [...press('I0.0', 'Start_PB'), ...products(k - 1), pause(300, `${k - 1} products counted`, { expect: { 'Q0.0': true, 'Q0.3': false } }), ...press('I0.2', `Sensor_1 (product ${k})`, { expect: { 'Q0.0': false, 'Q0.3': true } })] },
        { name: 'A product that waits at the sensor counts once', steps: [...press('I0.0', 'Start_PB'), on('I0.2', 'Sensor_1 stays on', { wait: 1500 }), off('I0.2', 'Sensor_1 off', { expect: { 'Q0.0': true, 'Q0.3': false } })] },
        { name: 'Reset, then a new batch', steps: [...press('I0.0', 'Start_PB'), ...products(k), pause(300, 'batch complete', { expect: { 'Q0.3': true } }), ...press('I0.3', 'Switch_1', { expect: { 'Q0.3': false } }), ...press('I0.0', 'Start_PB', { expect: { 'Q0.0': true, 'Q0.3': false } })] },
      ],
    },
    {
      id: 'press-counter', title: `Count presses with ADD (limit ${k})`, level: 3, points: 10,
      brief: [
        'Each press of Start_PB (%I0.0) adds 1 to Count (%MW12). Holding the button down still counts as one press.',
        `Alarm_Lamp (%Q0.3) is on while Count is ${k} or more.`,
        'Stop_PB (%I0.1) sets Count back to 0.',
      ],
      cases: [
        { name: 'Two presses give 2', steps: [...starts(2), pause(300, 'two presses', { expectWord: { MW12: 2 } })] },
        { name: 'A long press counts once', steps: [on('I0.0', 'hold Start_PB', { wait: 1500 }), off('I0.0', 'release Start_PB', { expectWord: { MW12: 1 } })] },
        { name: `The lamp comes on at ${k}`, steps: [...starts(k - 1), pause(300, `${k - 1} presses`, { expect: { 'Q0.3': false } }), ...press('I0.0', `Start_PB (press ${k})`, { expect: { 'Q0.3': true }, expectWord: { MW12: k } })] },
        { name: 'Stop_PB clears the count', steps: [...starts(2), ...press('I0.1', 'Stop_PB', { expectWord: { MW12: 0 } }), ...press('I0.0', 'Start_PB', { expectWord: { MW12: 1 } })] },
      ],
    },
  ];
}

/* ── Tests (timed sets of tasks) ──────────────────────────────────────── */
export interface Exam { id: string; title: string; minutes: number; taskIds: string[] }
export const EXAMS: Exam[] = [
  { id: 'quiz-bit', title: 'Quiz 1 — Bit logic', minutes: 20, taskIds: ['start-stop', 'interlock', 'enable-two-places'] },
  { id: 'quiz-timer', title: 'Quiz 2 — Timers and counters', minutes: 25, taskIds: ['delayed-start', 'run-on-fan', 'batch-counter'] },
  { id: 'logic-test', title: 'Logic test — mixed', minutes: 40, taskIds: ['status-lamps', 'interlock', 'delayed-start', 'batch-counter', 'press-counter'] },
];

const fnv = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
/** Variant 3, 4 or 5 taken from the student ID, so that neighbours work with different numbers. */
export const variantFor = (studentId: string) => 3 + (parseInt(fnv(studentId.trim().toLowerCase()), 16) % 3);
export const examTasks = (exam: Exam, k: number): Task[] => { const all = buildTasks(k); return exam.taskIds.map(id => all.find(t => t.id === id)).filter((t): t is Task => !!t); };

export interface ExamReport {
  v: 1; examId: string; examTitle: string; name: string; studentId: string; k: number;
  startedAt: string; finishedAt: string; leftPage: number;
  tasks: { id: string; title: string; score: number; max: number; cases: boolean[] }[];
  total: number; max: number; programs: Network[][]; check: string;
}
type Unsigned = Omit<ExamReport, 'check'>;
const sign = (r: Unsigned) => fnv(JSON.stringify(r));

export function buildReport(exam: Exam, who: { name: string; studentId: string; k: number; startedAt: number; leftPage: number }, programs: Network[][]): ExamReport {
  const tasks = examTasks(exam, who.k);
  const graded = tasks.map((t, i) => gradeTask(programs[i] || [], t));
  const body: Unsigned = {
    v: 1, examId: exam.id, examTitle: exam.title, name: who.name, studentId: who.studentId, k: who.k,
    startedAt: new Date(who.startedAt).toISOString(), finishedAt: new Date().toISOString(), leftPage: who.leftPage,
    tasks: tasks.map((t, i) => ({ id: t.id, title: t.title, score: graded[i].score, max: t.points, cases: graded[i].cases.map(c => c.pass) })),
    total: graded.reduce((a, g) => a + g.score, 0), max: tasks.reduce((a, t) => a + t.points, 0), programs,
  };
  return { ...body, check: sign(body) };
}

export interface Review { ok: boolean; error?: string; intact: boolean; rows: { title: string; claimed: number; regraded: number; max: number; results: CaseResult[] }[]; claimedTotal: number; regradedTotal: number; max: number }
/** Grade a submitted result file again from the programs it contains. The regraded score is the one to trust. */
export function reviewReport(r: ExamReport): Review {
  const exam = EXAMS.find(e => e.id === r.examId);
  if (!exam || r.v !== 1 || !Array.isArray(r.programs)) return { ok: false, error: 'This is not a result file from this simulator.', intact: false, rows: [], claimedTotal: 0, regradedTotal: 0, max: 0 };
  const { check, ...body } = r;
  const tasks = examTasks(exam, r.k);
  const rows = tasks.map((t, i) => { const g = gradeTask(r.programs[i] || [], t); return { title: t.title, claimed: r.tasks?.[i]?.score ?? 0, regraded: g.score, max: t.points, results: g.cases }; });
  return { ok: true, intact: sign(body as Unsigned) === check && variantFor(r.studentId) === r.k, rows, claimedTotal: r.total, regradedTotal: rows.reduce((a, x) => a + x.regraded, 0), max: rows.reduce((a, x) => a + x.max, 0) };
}
