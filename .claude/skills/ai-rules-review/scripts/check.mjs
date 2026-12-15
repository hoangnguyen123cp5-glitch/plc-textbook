#!/usr/bin/env node
// Mechanical half of the ai-rules-review skill.
// Collects the change set, runs tsc + eslint, and checks the AI-RULES.md rules
// that can be decided from the diff alone. Prints a Markdown report and exits
// 0 on PASS, 1 on FAIL, 2 if the checker itself broke.
//
// Usage: node check.mjs [--base <ref>] [--json]
//   --base <ref>  compare against merge-base(<ref>, HEAD) instead of HEAD
//                 (use --base main to review a whole branch + working tree)
//   --json        print machine-readable JSON instead of Markdown

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const baseArgIdx = args.indexOf('--base');
const baseArg = baseArgIdx >= 0 ? args[baseArgIdx + 1] : null;

function run(cmd, cmdArgs, opts = {}) {
  const r = spawnSync(cmd, cmdArgs, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '' };
}
const git = (...a) => run('git', ['-c', 'core.quotepath=off', ...a], { cwd: ROOT });

const ROOT = run('git', ['rev-parse', '--show-toplevel']).out.trim();
if (!ROOT) { console.error('Not inside a git repository.'); process.exit(2); }

let BASE = 'HEAD';
if (baseArg) {
  const mb = git('merge-base', baseArg, 'HEAD');
  if (mb.code !== 0) { console.error(`Cannot resolve base "${baseArg}": ${mb.err}`); process.exit(2); }
  BASE = mb.out.trim();
}

// ---------- change set ----------
const changes = []; // { status: 'A'|'M'|'D'|'R', path, oldPath }
{
  const r = git('diff', '--name-status', '-M', '-z', BASE);
  const parts = r.out.split('\0').filter(Boolean);
  for (let i = 0; i < parts.length; ) {
    const st = parts[i++];
    if (st.startsWith('R') || st.startsWith('C')) {
      const oldPath = parts[i++], newPath = parts[i++];
      changes.push({ status: st[0] === 'R' ? 'R' : 'A', path: newPath, oldPath });
    } else {
      changes.push({ status: st[0] === 'T' ? 'M' : st[0], path: parts[i++] });
    }
  }
  const u = git('ls-files', '--others', '--exclude-standard', '-z');
  for (const p of u.out.split('\0').filter(Boolean)) changes.push({ status: 'A', path: p, untracked: true });
}

const exists = (p) => fs.existsSync(path.join(ROOT, p));
const readCur = (p) => (exists(p) ? fs.readFileSync(path.join(ROOT, p), 'utf8') : null);
const readBase = (p) => { const r = git('show', `${BASE}:${p}`); return r.code === 0 ? r.out : null; };

function diffLines(c) {
  // returns { added: string[], removed: string[] }
  if (c.untracked) return { added: (readCur(c.path) || '').split(/\r?\n/), removed: [] };
  const paths = c.oldPath ? [c.oldPath, c.path] : [c.path];
  const r = git('diff', '-U0', '-M', BASE, '--', ...paths);
  const added = [], removed = [];
  for (const line of r.out.split(/\r?\n/)) {
    if (line.startsWith('+++') || line.startsWith('---')) continue;
    if (line.startsWith('+')) added.push(line.slice(1));
    else if (line.startsWith('-')) removed.push(line.slice(1));
  }
  return { added, removed };
}

const violations = []; // 🔴 hard rule broken -> FAIL
const approvals = [];  // 🟡 needs owner approval -> listed, does not fail on its own
const notes = [];      // informational

// ---------- 🔴 slug changes ----------
const SLUG_RE = /["']?slug["']?\s*:\s*["'`]([^"'`]+)["'`]/;
const isSlugFile = (p) => p && (p.startsWith('src/content/') || p === 'src/lib/lessons.ts');
for (const c of changes) {
  if (!isSlugFile(c.path) && !isSlugFile(c.oldPath)) continue;
  if (c.status === 'D' || c.status === 'R') {
    const gone = c.oldPath || c.path;
    if (gone.startsWith('src/content/') && /\.(ts|tsx|mdx?|json)$/.test(gone)) {
      violations.push({ rule: 'Đổi slug của lesson', file: gone,
        detail: `${c.status === 'D' ? 'Deleted' : `Renamed to ${c.path}`} — a lesson/topic content file; its slug (URL) disappears or moves.` });
    }
    continue;
  }
  const { added, removed } = diffLines(c);
  const addedSlugs = new Set(added.map((l) => l.match(SLUG_RE)?.[1]).filter(Boolean));
  for (const l of removed) {
    const s = l.match(SLUG_RE)?.[1];
    if (s && !addedSlugs.has(s)) {
      violations.push({ rule: 'Đổi slug của lesson', file: c.path, detail: `slug "${s}" removed or changed.` });
    }
  }
}

// ---------- 🔴 deleted / renamed files still referenced ----------
for (const c of changes.filter((c) => c.status === 'D' || c.status === 'R')) {
  const gone = c.oldPath || c.path;
  const stem = gone.replace(/\.(tsx?|jsx?|mjs|cjs|mdx?|css|json)$/, '');
  const importPath = stem.replace(/^src\//, '@/').replace(/\/index$/, '');
  const base = path.posix.basename(stem);
  // search for the alias form and for relative imports ending in the basename
  const r = git('grep', '-n', '-I', '-E', '--untracked',
    `['"](${importPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|\\.{1,2}/([^'"]*/)?${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(\\.[a-z]+)?['"]`,
    '--', 'src', '*.ts', '*.tsx', '*.mjs', '*.mdx');
  const hits = r.out.split(/\r?\n/).filter(Boolean).filter((h) => !h.startsWith(c.path + ':'));
  if (hits.length) {
    violations.push({ rule: 'Xóa/rename file đang dùng', file: gone,
      detail: `${c.status === 'D' ? 'Deleted' : `Renamed to ${c.path}`} but still referenced:\n` + hits.slice(0, 8).map((h) => `    ${h}`).join('\n') });
  } else {
    notes.push(`${c.status === 'D' ? 'Deleted' : 'Renamed'} ${gone}${c.status === 'R' ? ` → ${c.path}` : ''} — no remaining imports found (verify manually if it is loaded dynamically).`);
  }
}

// ---------- 🔴 package.json dependencies ----------
const pkg = changes.find((c) => c.path === 'package.json');
if (pkg) {
  const parse = (t) => { try { return JSON.parse(t); } catch { return null; } };
  const before = parse(readBase('package.json') || '{}') || {};
  const after = parse(readCur('package.json') || '{}');
  if (!after) violations.push({ rule: 'package.json', file: 'package.json', detail: 'package.json is not valid JSON.' });
  else for (const sec of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    const b = before[sec] || {}, a = after[sec] || {};
    for (const k of Object.keys(a)) {
      if (!(k in b)) violations.push({ rule: 'Thêm dependency mới vào package.json', file: 'package.json', detail: `new ${sec} entry "${k}": "${a[k]}"` });
      else if (a[k] !== b[k]) approvals.push({ rule: 'Dependency version changed', file: 'package.json', detail: `${sec}.${k}: ${b[k]} → ${a[k]}` });
    }
    for (const k of Object.keys(b)) if (!(k in a)) approvals.push({ rule: 'Dependency removed', file: 'package.json', detail: `${sec}.${k} removed` });
  }
}

// ---------- 🔴 next.config ----------
for (const c of changes) {
  for (const p of [c.path, c.oldPath]) {
    if (p && /^next\.config\.(m?js|ts|cjs)$/.test(p)) {
      violations.push({ rule: 'Sửa next.config.mjs', file: p, detail: `status ${c.status}` });
    }
  }
}

// ---------- 🔴 new routes in app/ ----------
const ROUTE_FILE = /(^|\/)(page|route|layout|template|default|loading|error|not-found)\.(tsx?|jsx?|mdx?)$/;
for (const c of changes.filter((c) => c.status === 'A' || c.status === 'R')) {
  if (/^(src\/)?app\//.test(c.path) && ROUTE_FILE.test(c.path)) {
    violations.push({ rule: 'Tự ý tạo route mới trong app/', file: c.path, detail: 'new route file (also counts as "Thêm trang mới" — needs approval).' });
  }
}

// ---------- 🔴 CSS variables in globals.css ----------
for (const c of changes.filter((c) => /(^|\/)globals\.css$/.test(c.path))) {
  const { added, removed } = diffLines(c);
  const varLines = [...removed.map((l) => `- ${l.trim()}`), ...added.map((l) => `+ ${l.trim()}`)]
    .filter((l) => /^[+-]\s*--[\w-]+\s*:/.test(l));
  if (varLines.length) {
    violations.push({ rule: 'Sửa globals.css phần CSS variable', file: c.path,
      detail: 'CSS custom property lines changed:\n' + varLines.slice(0, 12).map((l) => `    ${l}`).join('\n') });
  } else {
    notes.push(`${c.path} changed, but no CSS variable definitions were touched.`);
  }
}

// ---------- 🟡 ask-first areas ----------
for (const c of changes) {
  if (c.path.startsWith('src/types/') || (c.oldPath || '').startsWith('src/types/')) {
    approvals.push({ rule: 'Thay đổi cấu trúc dữ liệu (types/)', file: c.path, detail: `status ${c.status}` });
  }
  if (c.path === 'src/lib/lessons.ts' && c.status !== 'A') {
    approvals.push({ rule: 'Thay đổi logic trong lib/lessons.ts', file: c.path, detail: 'file modified' });
  }
  if (c.status === 'M' || c.status === 'R') {
    const baseText = readBase(c.oldPath || c.path);
    const baseLen = baseText ? baseText.split(/\r?\n/).length : 0;
    if (baseLen > 200) {
      const { added, removed } = diffLines(c);
      const churn = added.length + removed.length;
      if (churn > 120 || churn / baseLen > 0.4) {
        approvals.push({ rule: 'Refactor file lớn (>200 dòng)', file: c.path, detail: `${baseLen} lines, +${added.length}/-${removed.length}` });
      }
    }
  }
}

// ---------- tsc ----------
const tscBin = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
const tsc = { ran: false, errors: [] };
if (fs.existsSync(tscBin)) {
  tsc.ran = true;
  const r = run(process.execPath, [tscBin, '--noEmit', '-p', ROOT], { cwd: ROOT });
  for (const line of (r.out + r.err).split(/\r?\n/)) {
    if (/error TS\d+/.test(line)) tsc.errors.push(line.trim());
  }
  if (r.code !== 0 && tsc.errors.length === 0) tsc.errors.push(`tsc exited with code ${r.code}: ${(r.out + r.err).trim().slice(0, 500)}`);
} else {
  tsc.errors.push('typescript is not installed (node_modules/typescript missing) — run npm install.');
}

// ---------- eslint (changed files only, new errors vs base) ----------
const eslintRes = { ran: false, files: 0, newErrors: [], warnings: 0, preExistingErrors: 0, crash: null };
const LINTABLE = /\.(tsx?|jsx?|mjs|cjs)$/;
const lintTargets = changes.filter((c) => c.status !== 'D' && LINTABLE.test(c.path) && exists(c.path));
if (lintTargets.length) {
  try {
    const req = createRequire(path.join(ROOT, 'package.json'));
    const { ESLint } = req('eslint');
    const eslint = new ESLint({ cwd: ROOT });
    eslintRes.ran = true;
    for (const c of lintTargets) {
      const abs = path.join(ROOT, c.path);
      if (await eslint.isPathIgnored(abs)) continue;
      eslintRes.files++;
      const [cur] = await eslint.lintFiles([abs]);
      eslintRes.warnings += cur.warningCount;
      const curErrs = cur.messages.filter((m) => m.severity === 2);
      // baseline: count errors per rule in the base version of the same file
      const baseCounts = {};
      const baseText = c.untracked || c.status === 'A' ? null : readBase(c.oldPath || c.path);
      if (baseText != null) {
        const [b] = await eslint.lintText(baseText, { filePath: abs });
        for (const m of b.messages.filter((m) => m.severity === 2)) baseCounts[m.ruleId] = (baseCounts[m.ruleId] || 0) + 1;
      }
      const curCounts = {};
      for (const m of curErrs) curCounts[m.ruleId] = (curCounts[m.ruleId] || 0) + 1;
      for (const [rule, n] of Object.entries(curCounts)) {
        const before = baseCounts[rule] || 0;
        eslintRes.preExistingErrors += Math.min(n, before);
        if (n > before) {
          const msgs = curErrs.filter((m) => m.ruleId === rule);
          eslintRes.newErrors.push({
            file: c.path, rule: rule || '(parse error)', added: n - before,
            where: msgs.map((m) => `${m.line}:${m.column} ${m.message.split('\n')[0]}`).slice(0, 5),
          });
        }
      }
    }
  } catch (e) {
    eslintRes.crash = String(e && e.stack || e).slice(0, 800);
  }
}

// ---------- verdict ----------
const reasons = [];
if (violations.length) reasons.push(`${violations.length} AI-RULES violation(s)`);
if (tsc.errors.length) reasons.push(`${tsc.errors.length} TypeScript error(s)`);
if (eslintRes.newErrors.length) reasons.push(`${eslintRes.newErrors.reduce((s, e) => s + e.added, 0)} new ESLint error(s)`);
if (eslintRes.crash) reasons.push('ESLint could not run');
const verdict = reasons.length ? 'FAIL' : 'PASS';

const result = { verdict, reasons, base: baseArg ? `${baseArg} (merge-base ${BASE.slice(0, 8)})` : 'HEAD', changes, violations, approvals, notes, tsc, eslint: eslintRes };

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const L = [];
  L.push(`## Mechanical check: ${verdict}${reasons.length ? ' — ' + reasons.join(', ') : ''}`);
  L.push('');
  L.push(`Compared against: ${result.base}. Changed files: ${changes.length}.`);
  for (const c of changes) L.push(`- ${c.status}${c.untracked ? '?' : ''} ${c.oldPath ? c.oldPath + ' → ' : ''}${c.path}`);
  L.push('');
  L.push(`### TypeScript (tsc --noEmit): ${tsc.errors.length ? `${tsc.errors.length} error(s)` : 'clean'}`);
  for (const e of tsc.errors.slice(0, 30)) L.push(`- ${e}`);
  if (tsc.errors.length > 30) L.push(`- … ${tsc.errors.length - 30} more`);
  L.push('');
  const nNew = eslintRes.newErrors.reduce((s, e) => s + e.added, 0);
  L.push(`### ESLint (changed files only): ${eslintRes.crash ? 'CRASHED' : !lintTargets.length ? 'no lintable files changed' : `${nNew} new error(s), ${eslintRes.preExistingErrors} pre-existing error(s), ${eslintRes.warnings} warning(s) in ${eslintRes.files} file(s)`}`);
  if (eslintRes.crash) L.push('```\n' + eslintRes.crash + '\n```');
  for (const e of eslintRes.newErrors) {
    L.push(`- ${e.file} — ${e.rule} (+${e.added})`);
    for (const w of e.where) L.push(`    - ${w}`);
  }
  L.push('');
  L.push(`### 🔴 AI-RULES violations (mechanical): ${violations.length || 'none'}`);
  for (const v of violations) L.push(`- **${v.rule}** — ${v.file}: ${v.detail}`);
  L.push('');
  L.push(`### 🟡 Needs owner approval: ${approvals.length || 'none'}`);
  for (const a of approvals) L.push(`- **${a.rule}** — ${a.file}: ${a.detail}`);
  if (notes.length) { L.push(''); L.push('### Notes'); for (const n of notes) L.push(`- ${n}`); }
  console.log(L.join('\n'));
}
process.exit(verdict === 'PASS' ? 0 : 1);
