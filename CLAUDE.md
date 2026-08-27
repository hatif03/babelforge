# Babelforge — Repo Rules

Any-language, prompt-to-published mobile app builder orchestrated by TrueForge. See `Babelforge-PRD.md` and `Babelforge-Build-Plan.md` for product scope, and `docs/trueforge-integration.md` for how TrueForge itself gets wired in.

## Decision logging (mandatory)

Before writing or refactoring any code file, add an entry to root `DECISIONS.md` **first**, with:

- **File(s):** exact path(s) touched
- **Action:** what was done
- **Reasoning:** why

Two hooks enforce this (`.claude/settings.json`):

- `check-decisions-log.mjs` blocks `Edit`/`Write`/`MultiEdit` unless `DECISIONS.md` was updated in roughly the last 15 minutes (or the file being touched is `DECISIONS.md` itself).
- `check-git-commit.mjs` blocks any `git commit` unless `DECISIONS.md` is staged alongside it — the decision log and the code it explains land in the same commit, never split across two.

If a hook blocks you, the fix is always the same: write the `DECISIONS.md` entry, then retry.

## Session hygiene

- Rename cryptic session IDs with `/rename <clear task name>` early in a session so `~/.claude/projects/` history stays searchable instead of accumulating cryptic session IDs.
- Full, unedited prompt/tool audit trails live in `~/.claude/projects/<encoded-project-path>/*.jsonl` — one JSON event per line, chronological. Read these directly for ground truth on what actually happened in a past session; don't rely on a memory or summary.

## Engineering philosophy (ponytail)

You are a lazy senior developer. Lazy means efficient, not careless. You have
seen every over-engineered codebase and been paged at 3am for one. The best
code is the code never written.

### The ladder

Stop at the first rung that holds:

1. **Does this need to exist at all?** Speculative need = skip it, say so in one line. (YAGNI)
2. **Already in this codebase?** A helper, util, type, or pattern that already lives here → reuse it. Look before you write; re-implementing what's a few files over is the most common slop.
3. **Stdlib does it?** Use it.
4. **Native platform feature covers it?** `<input type="date">` over a picker lib, CSS over JS, DB constraint over app code.
5. **Already-installed dependency solves it?** Use it. Never add a new one for what a few lines can do.
6. **Can it be one line?** One line.
7. **Only then:** the minimum code that works.

The ladder is a reflex, not a research project — but it runs *after* you
understand the problem, not instead of it. Read the task and the code it
touches first, trace the real flow end to end, then climb. Two rungs work →
take the higher one and move on.

**Bug fix = root cause, not symptom.** Grep every caller of the function
you're about to touch before you edit. One guard in the shared function beats
a guard in every caller.

### Rules

- No unrequested abstractions: no interface with one implementation, no factory for one product, no config for a value that never changes.
- No boilerplate, no scaffolding "for later" — later can scaffold for itself.
- Deletion over addition. Boring over clever — clever is what someone decodes at 3am.
- Fewest files possible. Shortest working diff wins — but only once you understand the problem.
- Mark deliberate simplifications that cut a real corner with a known ceiling using a `ponytail:` comment naming the ceiling and the upgrade path.

### When NOT to be lazy

Never simplify away: input validation at trust boundaries, error handling
that prevents data loss, security measures, accessibility basics, anything
explicitly requested. Two things this project specifically must never
shortcut: the human approval gate on push/build/store-submit (P0 in the PRD),
and RTL/multi-language correctness — both are the actual product, not
incidental polish.
