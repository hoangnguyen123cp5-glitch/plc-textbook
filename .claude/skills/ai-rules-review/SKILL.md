---
name: ai-rules-review
description: Review the current changes in the plc-textbook repo against AI-RULES.md, run tsc and ESLint, and give a single PASS or FAIL verdict. Use this whenever the user asks to check, review, verify or gate changes before committing or merging in this repo, e.g. "review my changes", "check the diff against the rules", "is this safe to commit", "kiểm tra thay đổi", "chạy review", "did the AI break any rules", or after an AI agent finished editing and the user wants to know whether to keep or revert the work. Also use it for a branch review ("review this branch against main").
---

# AI-RULES review

This repo has a rulebook, `AI-RULES.md` (written in Vietnamese), that every AI agent must follow. Its workflow is: commit a checkpoint → let the AI edit → **review the diff** → commit or `git checkout .`. This skill is that review step. It gives the owner one clear answer, PASS or FAIL, with the reasons, so they can decide quickly whether to commit or revert.

The review has two parts:

1. **Mechanical checks** (`scripts/check.mjs`): the change set, `tsc --noEmit`, ESLint on the changed files, and the rules that can be decided from the diff alone.
2. **Judgment review** (you): read the diff against AI-RULES.md for what a script can't see.

## Step 1: Run the checker

From the repo root:

```bash
node .claude/skills/ai-rules-review/scripts/check.mjs            # working tree + untracked vs HEAD (default)
node .claude/skills/ai-rules-review/scripts/check.mjs --base main # whole branch + working tree vs main
```

Pick `--base <branch>` when the user asks about a branch or PR, or when the working tree is clean but there are commits that aren't on main. If the tree is clean against HEAD and there's no base to compare with, say there's nothing to review and stop.

Exit code 0 = mechanical PASS, 1 = mechanical FAIL, 2 = the checker itself couldn't run (report that, don't guess a verdict). Each check works like this:

- **tsc** runs on the whole project. The project compiles clean, so any error fails the check.
- **ESLint** runs only on the changed files and counts only *new* errors, compared rule by rule with the same file at the base. The repo already has dozens of ESLint errors in untouched files, and the change shouldn't be blamed for those. Pre-existing errors and warnings are reported but don't fail the check.
- **🔴 rules** fail the check: changed or removed `slug` values or deleted/renamed files under `src/content/`, deleted/renamed files that are still imported, new entries in `package.json` dependencies, any change to `next.config.*`, new route files in `src/app/`, and changed CSS variable lines in `globals.css`.
- **🟡 rules** are listed as "needs approval": edits to `src/types/`, logic changes in `src/lib/lessons.ts`, big refactors of files over 200 lines, and dependency version bumps. You can't know whether the owner already approved these, so they don't fail on their own. Flag them so the owner can confirm.

## Step 2: Judgment review

Read `AI-RULES.md` itself every time. It's the source of truth and it changes. If it now contains a rule the script doesn't check, apply it yourself. Then look at `git diff <base>` (plus the untracked files) and check:

- **Slugs are URLs.** The slug list printed in AI-RULES.md is out of date. The real slugs are the folder names under `src/content/` and the `"slug": "..."` fields in its files. Also watch for indirect breakage: a topic dropped from a lesson's `topicOrder`, or lookups in `src/lib/lessons.ts` changed so an existing slug no longer resolves.
- **Scope creep.** The green list covers content (`src/content/`, `data/lesson-content.ts`, `data/narration/`), animations, inline styling, new sections in existing lessons, and obvious TypeScript fixes. Changes outside it, like new pages, data-shape changes or rewritten shared components, belong in 🟡 even when the script didn't catch them.
- **Things the script can miss.** Dynamic imports or string paths to a deleted file, a new page added without a `page.tsx` (for example through a catch-all route's data), dependencies pulled in through `npx`/CDN `<script>` tags, and CSS variables redefined outside `globals.css`.

Base every finding on a specific file and line. A guess is not a violation. If you suspect something but can't confirm it, list it as a note.

Your judgment can turn a mechanical PASS into FAIL (a 🔴 rule clearly broken in a way the script missed). It can also clear a false positive, for example when the script flags a deleted file whose "reference" turns out to be a comment or a same-named file elsewhere. When you override the script, say so and say why.

## Step 3: Report

Use this exact shape so the verdict is the first thing the owner sees:

```
# Review: PASS | FAIL

**Reason:** <one line, e.g. "2 new ESLint errors and slug changed in src/content/03-binary-operations/_lesson.ts" or "tsc clean, no new lint errors, no rule violations">

| Check | Result |
|---|---|
| TypeScript (tsc) | ✅ clean / ❌ N errors |
| ESLint (changed files) | ✅ no new errors / ❌ N new errors (M pre-existing ignored) |
| AI-RULES 🔴 | ✅ none / ❌ N violations |
| AI-RULES 🟡 needs approval | — none / ⚠️ N items |

## Problems
<each FAIL reason: file:line, which rule or error, and the concrete fix>

## Needs your approval
<each 🟡 item, one line each>

## Notes
<optional: false positives you cleared, things worth a second look>

**Next step:** <"Safe to commit: git add . && git commit -m '...'" on PASS; on FAIL, either fix the listed items or revert with `git checkout .` (and `git clean -fd` for new files). Say which you'd recommend.>
```

Leave out empty sections, except the table and the verdict.

Don't fix anything during the review unless the user asks. The owner decides between fixing and reverting, and a review that quietly edits files muddies the diff they're judging. If they then ask you to fix the problems, re-run the checker afterwards and give the new verdict.
