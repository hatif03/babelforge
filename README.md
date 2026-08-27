# Babelforge

An any-language, prompt-to-published mobile app builder — orchestrated by [TrueForge](https://trueforge.dev), built on top of Expo's own agent-native tooling rather than reinventing it.

Full product spec: [`Babelforge-PRD.md`](./Babelforge-PRD.md). Day-by-day tracker: [`Babelforge-Build-Plan.md`](./Babelforge-Build-Plan.md). How TrueForge itself gets wired in: [`docs/trueforge-integration.md`](./docs/trueforge-integration.md).

## Repo layout

```
agent/agent.json        TrueForge orchestrator definition (draft — needs a model + registered connectors)
skills/                 Babelforge-specific SKILL.md packs (i18n/RTL, approval gates, mobile preview)
docs/                   TrueForge integration research
web/                    Next.js landing shell (static, no backend yet)
DECISIONS.md            Running decision log — see below
CLAUDE.md               Repo rules for any Claude Code session working here
```

## Quick start

```
cd web
npm install
npm run dev
```

## Decision log

Every code write or refactor in this repo gets a `DECISIONS.md` entry first — File(s), Action, Reasoning — enforced by two hooks in `.claude/settings.json`:

- writes are blocked unless `DECISIONS.md` was touched recently
- `git commit` is blocked unless `DECISIONS.md` is staged alongside the code it explains

Full rules live in [`CLAUDE.md`](./CLAUDE.md). Raw, unedited session audit trails (every prompt and tool call, chronological) live outside this repo in `~/.claude/projects/<encoded-project-path>/*.jsonl`.

## Next up (not in this repo yet)

- Create the GitHub repo and push (needs a GitHub account)
- Connect Qodo to the repo — required from day one per the hackathon rules
- Run `npx @truefoundry/trueforge`, register the `github` and `expo` connectors and the Expo skills source in its Settings UI, fill in `agent/agent.json`'s `model.name`
- Wire the orchestrator to a real sandboxed Expo project — the actual QR/live-preview loop and the GitHub push approval gate
