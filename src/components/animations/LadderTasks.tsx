'use client';

import { useEffect, useRef, useState } from 'react';
import type { Network } from './ladderCore';
import {
  buildTasks, gradeTask, EXAMS, examTasks, variantFor, buildReport, reviewReport,
  type GradeResult, type ExamReport, type Review, type Task,
} from './ladderGrading';

/* Exercises with automatic checking, timed tests and a review tool for
   result files. It sits on top of the ladder editor and only needs the
   current program and a way to replace it. */

interface Props {
  nets: Network[];
  /** Replace the program in the editor (also stops the simulator). */
  onLoad: (nets: Network[]) => void;
  /** True while a test is running: the editor hides examples and saved programs. */
  onLock: (locked: boolean) => void;
}

type Mode = 'free' | 'practice' | 'exam' | 'review';
interface ExamRun { examId: string; name: string; studentId: string; k: number; startedAt: number; endsAt: number; idx: number; programs: Network[][]; leftPage: number; report?: ExamReport }

const PRACTICE_K = 3;
const SOLVED_KEY = 'plc-textbook-exercises';
const EXAM_KEY = 'plc-textbook-exam';
const UI = '"Segoe UI", Tahoma, Arial, sans-serif';
const blank = (): Network[] => [{ id: 1, title: '', blocks: [], coils: [] }];
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const mmss = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const read = <T,>(key: string, fallback: T): T => { try { const raw = window.localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { if (value === null) window.localStorage.removeItem(key); else window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };

const btn: React.CSSProperties = { fontFamily: UI, fontSize: 12.5, padding: '4px 10px', border: '1px solid #b8c2cc', borderRadius: 3, background: '#fdfdfd', cursor: 'pointer', color: '#1b1b1b' };
const primary: React.CSSProperties = { ...btn, background: '#0a5cad', borderColor: '#0a5cad', color: '#fff', fontWeight: 700 };
const field: React.CSSProperties = { fontFamily: UI, fontSize: 12.5, padding: '3px 6px', border: '1px solid #b8c2cc', borderRadius: 3 };
const LEVEL = ['', 'Basic', 'Intermediate', 'Advanced'];

function Brief({ task }: { task: Task }) {
  return (
    <div>
      <div style={{ fontWeight: 700, marginBottom: 2 }}>{task.title} <span style={{ fontWeight: 400, color: '#5b6875' }}>· {LEVEL[task.level]} · {task.points} points</span></div>
      <ul style={{ margin: '2px 0 0', paddingLeft: 18, lineHeight: 1.5 }}>{task.brief.map(b => <li key={b}>{b}</li>)}</ul>
    </div>
  );
}

function Cases({ result }: { result: GradeResult }) {
  return (
    <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0 }}>
      {result.cases.map(c => (
        <li key={c.name} style={{ padding: '2px 0', color: c.pass ? '#17692a' : '#a4262c' }}>
          <strong>{c.pass ? '✓' : '✗'}</strong> {c.name}{c.detail && <span style={{ color: '#5b6875' }}> — {c.detail}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function LadderTasks({ nets, onLoad, onLock }: Props) {
  const [mode, setMode] = useState<Mode>('free');
  const [taskId, setTaskId] = useState('');
  const [result, setResult] = useState<GradeResult | null>(null);
  const [solved, setSolved] = useState<Record<string, number>>({});
  const [run, setRun] = useState<ExamRun | null>(null);
  const [form, setForm] = useState({ examId: EXAMS[0].id, name: '', studentId: '' });
  const [now, setNow] = useState(0);
  const [review, setReview] = useState<{ report: ExamReport; res: Review } | null>(null);
  const [note, setNote] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const latest = useRef<{ run: ExamRun | null; nets: Network[] }>({ run: null, nets });
  useEffect(() => { latest.current = { run, nets }; });

  const practice = buildTasks(PRACTICE_K);
  const task = practice.find(t => t.id === taskId) || null;
  const exam = run ? EXAMS.find(e => e.id === run.examId) || null : null;
  const tasks = run && exam ? examTasks(exam, run.k) : [];
  const live = !!run && !run.report;

  // Restore solved exercises and an unfinished test after a reload.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setSolved(read<Record<string, number>>(SOLVED_KEY, {}));
      const saved = read<ExamRun | null>(EXAM_KEY, null);
      if (saved && EXAMS.some(e => e.id === saved.examId)) { setRun(saved); setMode('exam'); setNow(Date.now()); if (!saved.report) { onLoad(clone(saved.programs[saved.idx] || blank())); onLock(true); } }
    });
    return () => window.cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the running test in storage, including the program being edited.
  useEffect(() => {
    if (!run || run.report) return;
    const programs = run.programs.map((p, i) => (i === run.idx ? nets : p));
    write(EXAM_KEY, { ...run, programs });
  }, [run, nets]);

  const finish = (r: ExamRun, current: Network[]) => {
    const ex = EXAMS.find(e => e.id === r.examId); if (!ex) return;
    const programs = r.programs.map((p, i) => (i === r.idx ? clone(current) : p));
    const report = buildReport(ex, r, programs);
    const done = { ...r, programs, report };
    setRun(done); write(EXAM_KEY, done); onLock(false);
  };

  // Clock, automatic hand-in at the end of the time, and a count of how often the page was left.
  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => {
      const r = latest.current.run; const t0 = Date.now();
      setNow(t0);
      if (r && !r.report && t0 >= r.endsAt) finish(r, latest.current.nets);
    }, 1000);
    const vis = () => { if (document.hidden) setRun(r => (r && !r.report ? { ...r, leftPage: r.leftPage + 1 } : r)); };
    document.addEventListener('visibilitychange', vis);
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', vis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  const pickTask = (id: string) => { setTaskId(id); setResult(null); };
  const check = () => {
    if (!task) return;
    const g = gradeTask(nets, task); setResult(g);
    if (g.score > (solved[task.id] ?? -1)) { const s = { ...solved, [task.id]: g.score }; setSolved(s); write(SOLVED_KEY, s); }
  };

  const startExam = () => {
    const ex = EXAMS.find(e => e.id === form.examId);
    if (!ex || !form.name.trim() || !form.studentId.trim()) { setNote('Enter your name and student ID first.'); return; }
    const t = Date.now();
    const r: ExamRun = { examId: ex.id, name: form.name.trim(), studentId: form.studentId.trim(), k: variantFor(form.studentId), startedAt: t, endsAt: t + ex.minutes * 60000, idx: 0, programs: ex.taskIds.map(blank), leftPage: 0 };
    setNote(''); setNow(t); setRun(r); onLoad(blank()); onLock(true);
  };
  const goto = (i: number) => {
    if (!run || run.report || i < 0 || i >= run.programs.length || i === run.idx) return;
    const programs = run.programs.map((p, j) => (j === run.idx ? clone(nets) : p));
    setRun({ ...run, programs, idx: i }); onLoad(clone(programs[i]));
  };
  const closeExam = () => { setRun(null); write(EXAM_KEY, null); onLock(false); setMode('free'); };

  const download = (r: ExamReport) => {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(r)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `plc-result-${r.studentId.replace(/[^\w-]/g, '_')}-${r.examId}.json`;
      document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setNote('The file could not be saved. Use “Copy summary” instead.'); }
  };
  const summary = (r: ExamReport) => [`${r.examTitle}`, `${r.name} — ${r.studentId}`, `Score ${r.total}/${r.max}`, ...r.tasks.map(t => `  ${t.title}: ${t.score}/${t.max}`), `Finished ${r.finishedAt}`, `Left the page ${r.leftPage} time(s)`, `Check ${r.check}`].join('\n');
  const copy = (r: ExamReport) => { navigator.clipboard.writeText(summary(r)).then(() => setNote('Summary copied.'), () => setNote('Copying was blocked by the browser.')); };

  const openFile = (f: File | undefined) => {
    if (!f) return;
    f.text().then(txt => {
      try { const report = JSON.parse(txt) as ExamReport; const res = reviewReport(report); setReview({ report, res }); setNote(res.ok ? '' : res.error || ''); }
      catch { setReview(null); setNote('This file could not be read.'); }
    });
  };

  const tab = (m: Mode, text: string) => (
    <button key={m} disabled={live && m !== 'exam'} onClick={() => { setMode(m); setNote(''); }}
      style={{ ...btn, border: 'none', borderBottom: mode === m ? '2px solid #0a5cad' : '2px solid transparent', borderRadius: 0, background: 'transparent', fontWeight: mode === m ? 700 : 400, color: live && m !== 'exam' ? '#9aa5b1' : '#1b1b1b' }}>{text}</button>
  );
  const done = practice.filter(t => (solved[t.id] ?? 0) >= t.points).length;

  return (
    <div style={{ fontFamily: UI, fontSize: 12.5, color: '#1b1b1b', background: '#f7f9fb', borderBottom: '1px solid #b8c2cc' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, padding: '2px 6px', borderBottom: mode === 'free' ? 'none' : '1px solid #dde3ea' }}>
        {tab('free', 'Free practice')}{tab('practice', `Exercises (${done}/${practice.length} solved)`)}{tab('exam', 'Test')}{tab('review', 'Review a result file')}
        {live && run && <span style={{ marginLeft: 'auto', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: run.endsAt - now < 120000 ? '#a4262c' : '#1b1b1b' }} aria-live="off">Time left {mmss(run.endsAt - now)}</span>}
      </div>

      {mode === 'practice' && (
        <div style={{ padding: '8px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 6 }}>
            <label>Exercise&nbsp;
              <select style={field} value={taskId} onChange={e => pickTask(e.target.value)} aria-label="Choose an exercise">
                <option value="">Choose…</option>
                {practice.map(t => <option key={t.id} value={t.id}>{(solved[t.id] ?? 0) >= t.points ? '✓ ' : ''}{t.title} — {LEVEL[t.level]}</option>)}
              </select>
            </label>
            {task && <button style={primary} onClick={check}>Check my program</button>}
            {task && <button style={btn} onClick={() => { onLoad(blank()); setResult(null); }}>Start from an empty program</button>}
          </div>
          {task ? <Brief task={task} /> : <span style={{ color: '#5b6875' }}>Choose an exercise, build the program below, then press “Check my program”. The check runs your program through a set of test cases, like a commissioning test.</span>}
          {task && result && (
            <div style={{ marginTop: 8, padding: '6px 8px', background: '#fff', border: `1px solid ${result.score === result.max ? '#7bc47f' : '#e0b4b4'}`, borderRadius: 3 }} role="status">
              <strong>{result.score === result.max ? 'All test cases passed' : `${result.passed} of ${result.cases.length} test cases passed`} — {result.score}/{result.max} points</strong>
              <Cases result={result} />
            </div>
          )}
        </div>
      )}

      {mode === 'exam' && !run && (
        <div style={{ padding: '8px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <label>Test&nbsp;
              <select style={field} value={form.examId} onChange={e => setForm({ ...form, examId: e.target.value })} aria-label="Choose a test">
                {EXAMS.map(e => <option key={e.id} value={e.id}>{e.title} · {e.taskIds.length} tasks · {e.minutes} min</option>)}
              </select>
            </label>
            <label>Full name&nbsp;<input style={{ ...field, width: 150 }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
            <label>Student ID&nbsp;<input style={{ ...field, width: 110 }} value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} /></label>
            <button style={primary} onClick={startExam}>Start the test</button>
          </div>
          <p style={{ margin: '6px 0 0', color: '#5b6875', lineHeight: 1.5 }}>
            The clock starts at once and the test is handed in automatically when the time is over. During the test there is no automatic check: test your program yourself with the simulator. Examples and saved programs are switched off. At the end you get a result file to send to your teacher.
          </p>
        </div>
      )}

      {mode === 'exam' && run && !run.report && tasks[run.idx] && (
        <div style={{ padding: '8px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
            <strong>{exam?.title}</strong><span style={{ color: '#5b6875' }}>{run.name} · {run.studentId}</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {tasks.map((t, i) => <button key={t.id} onClick={() => goto(i)} aria-current={i === run.idx} style={{ ...btn, fontWeight: i === run.idx ? 700 : 400, background: i === run.idx ? '#dbe9f8' : '#fdfdfd' }}>Task {i + 1}</button>)}
              <button style={primary} onClick={() => finish(run, nets)}>Hand in</button>
            </span>
          </div>
          <Brief task={tasks[run.idx]} />
        </div>
      )}

      {mode === 'exam' && run?.report && (
        <div style={{ padding: '8px 10px' }}>
          <strong>{run.report.examTitle} — {run.report.name} ({run.report.studentId}): {run.report.total}/{run.report.max} points</strong>
          <table style={{ borderCollapse: 'collapse', marginTop: 6 }}>
            <tbody>{run.report.tasks.map(t => (
              <tr key={t.id}><td style={{ padding: '2px 14px 2px 0' }}>{t.title}</td><td style={{ padding: '2px 14px 2px 0', fontVariantNumeric: 'tabular-nums' }}>{t.score}/{t.max}</td><td style={{ color: '#5b6875' }}>{t.cases.filter(Boolean).length} of {t.cases.length} test cases</td></tr>
            ))}</tbody>
          </table>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            <button style={primary} onClick={() => download(run.report!)}>Download result file</button>
            <button style={btn} onClick={() => copy(run.report!)}>Copy summary</button>
            <button style={btn} onClick={closeExam}>Close the test</button>
          </div>
          <p style={{ margin: '6px 0 0', color: '#5b6875' }}>Send the result file to your teacher. It contains your programs, so the score is checked again when the file is opened.</p>
        </div>
      )}

      {mode === 'review' && (
        <div style={{ padding: '8px 10px' }}>
          <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={e => { openFile(e.target.files?.[0]); e.target.value = ''; }} />
          <button style={primary} onClick={() => fileRef.current?.click()}>Open a result file…</button>
          <span style={{ marginLeft: 8, color: '#5b6875' }}>For teachers: the programs in the file are graded again here, so an edited score has no effect.</span>
          {review?.res.ok && (
            <div style={{ marginTop: 8 }}>
              <strong>{review.report.examTitle} — {review.report.name} ({review.report.studentId})</strong>
              <div style={{ color: '#5b6875' }}>Variant {review.report.k} · started {review.report.startedAt} · finished {review.report.finishedAt} · left the page {review.report.leftPage} time(s)</div>
              <div style={{ margin: '4px 0', fontWeight: 700, color: review.res.intact && review.res.claimedTotal === review.res.regradedTotal ? '#17692a' : '#a4262c' }}>
                Regraded score {review.res.regradedTotal}/{review.res.max}
                {review.res.claimedTotal !== review.res.regradedTotal ? ` — the file claims ${review.res.claimedTotal}` : ''}
                {review.res.intact ? '' : ' — the file was changed after it was produced'}
              </div>
              {review.res.rows.map((row, i) => (
                <details key={row.title} style={{ background: '#fff', border: '1px solid #dde3ea', borderRadius: 3, padding: '4px 8px', marginTop: 4 }}>
                  <summary style={{ cursor: 'pointer' }}>Task {i + 1}: {row.title} — {row.regraded}/{row.max}</summary>
                  <Cases result={{ taskId: '', cases: row.results, passed: 0, score: row.regraded, max: row.max }} />
                  <button style={{ ...btn, marginTop: 4 }} onClick={() => onLoad(clone(review.report.programs[i] || blank()))}>Show this program in the editor</button>
                </details>
              ))}
            </div>
          )}
        </div>
      )}

      {note && <div style={{ padding: '0 10px 8px', color: '#a4262c' }} role="status">{note}</div>}
    </div>
  );
}
