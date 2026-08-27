# Decisions Log

Every code write or refactor gets an entry here **first** — see `CLAUDE.md` for the mandate. Newest entries at the bottom.

Format:

```
## YYYY-MM-DD HH:MM — <short title>
- **File(s):** paths touched
- **Action:** what changed
- **Reasoning:** why
```

---

## 2026-08-27 09:00 — Repo foundation

- **File(s):** `.gitignore`, `README.md`, `CLAUDE.md`, `DECISIONS.md`, `.claude/settings.json`, `.claude/hooks/check-decisions-log.mjs`, `.claude/hooks/check-git-commit.mjs`, `docs/trueforge-integration.md`, `agent/agent.json`, `skills/babelforge-i18n-rtl/SKILL.md`, `skills/babelforge-approval-gates/SKILL.md`, `skills/babelforge-mobile-preview/SKILL.md`, `web/*`
- **Action:** Initialized the repo from scratch: git init, this decision-logging system and its enforcement hooks, the ponytail engineering-philosophy mandate in `CLAUDE.md`, a TrueForge integration research doc + draft orchestrator `agent.json` + 3 Babelforge-specific skill packs, and a static Apple/anything.com-style Next.js landing shell.
- **Reasoning:** Nothing existed yet (no git repo, no code — see `Babelforge-Build-Plan.md` Day 0 checklist). This is the foundation everything else builds on: the logging system needs to exist before it can be enforced on later work, and the TrueForge scaffolding needs to exist before the real orchestrator loop is wired up in a follow-up plan.
