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

## 2026-08-27 09:40 — Run TrueForge locally via Docker Compose; patch its HOST bind

- **File(s):** `d:\trueforge\docker-compose.yml` (outside this repo — a sibling clone of `truefoundry/trueforge` used to run the tool locally, not tracked here)
- **Action:** `npx @truefoundry/trueforge` (local/standalone mode) fails on native Windows — a Windows-specific ESM loader bug (`Received protocol 'c:'`) plus its local sandbox provider only supports macOS/Linux. WSL is also broken on this machine (`E_UNEXPECTED` starting the Ubuntu distro). Switched to TrueForge's officially-supported Docker Compose ("hosted mode") path instead: cloned the repo to `d:\trueforge`, `docker compose up --build`. Containers built and Postgres/Redis came up healthy, but the `server` container stayed `unhealthy` — it logged "Agent server listening on http://localhost:8790" but was unreachable on the published port. Diagnosed via `docker exec` + `/proc/net/tcp(6)`: nothing sets `HOST` in the compose file's `server.environment` block (which explicitly overrides `.env`/image defaults), so the app defaults to binding to hostname `localhost`, which Node resolves to `::1` — IPv6 loopback only, inside the container's own network namespace, unreachable via Docker's published port. Added `HOST: 0.0.0.0` to that `environment:` block.
- **Reasoning:** This is a real gap in the upstream `docker-compose.yml` (its own in-repo comment claims "Production Docker images set 0.0.0.0", which isn't actually happening here) — Docker Compose is TrueForge's own documented path for this exact platform situation, and binding to all interfaces is required for anything published through Docker's NAT to reach the app. Recorded here (even though the patched file lives outside this repo) because it's the reason TrueForge is reachable at all on this machine, and future setup on Windows/Docker will hit the identical failure otherwise.

## 2026-08-27 07:24 — Install Qodo agent skills for Claude Code and Cursor

- **File(s):** `.claude/skills/qodo-get-rules/`, `.claude/skills/qodo-pr-resolver/`, `.cursor/skills/qodo-get-rules/`, `.cursor/skills/qodo-pr-resolver/`, `.agents/skills/` (if the skills CLI places Cursor project skills there), `skills-lock.json`
- **Action:** Install `qodo-ai/qodo-skills` (`qodo-get-rules` + `qodo-pr-resolver`) into Claude Code and Cursor via `npx skills add`, copied not symlinked so Windows does not need Developer Mode.
- **Reasoning:** Hackathon rule is that Qodo must review every substantive PR. The GitHub review is still the evidence judges check; these skills only let Claude Code and Cursor fetch findings and fix them in the editor. Copied into the repo so teammates get the same skills without a second install.

## 2026-08-27 07:50 — Set the orchestrator model to Gemini 3 Pro

- **File(s):** `agent/agent.json`
- **Action:** Set `model.name` to `"google-gemini/gemini-3-1-pro-preview"`, replacing the `REPLACE_WITH_YOUR_MODEL` placeholder — matches the `provider/model-id` format from TrueForge's own cookbook example, and the `google-gemini` provider connected in TrueForge's Settings → Models UI.
- **Reasoning:** Two Gemini models are connected (`gemini-3-1-pro-preview`, `gemini-3-6-flash`). Picked pro over flash: the orchestrator plans multi-step work, delegates to dynamic sub-agents, and has to reason correctly through approval gates before an irreversible action — exactly where a flash-tier model is most likely to skip a step. Flash is worth revisiting for cheaper subagents later if cost becomes a concern, not for the orchestrator itself.

## 2026-08-27 15:55 — Create the `babelforge` agent via TrueForge's API, not its UI

- **File(s):** none in this repo — a TrueForge server-side resource (agent id `01m11cy53betkdh2kkzydcqyed`), created from the existing `agent/agent.json` content
- **Action:** TrueForge's "Agents Library" UI only supports building an agent conversationally then saving it — there's no import-from-JSON option. Confirmed the real shape via its own OpenAPI spec (`GET /api/v1/openapi.json`): `POST /api/v1/agents` takes `{"name": "<resource-name>", "manifest": <AgentSpec>}`, where `AgentSpec` is exactly our `agent.json`'s shape. Verified both MCP connectors (`github`, `expo` — both `authenticated`) and all 8 skills (5 Expo official + 3 Babelforge-specific) were already registered and named exactly as referenced, plus a Daytona sandbox provider was already configured and `ready`. Posted `agent/agent.json` as the manifest with name `babelforge`; created successfully.
- **Reasoning:** The UI path didn't exist for this, so the documented HTTP API was the correct way in rather than hand-recreating the whole spec by clicking through a chat-based builder. Recorded here because the agent's actual definition of record now lives in TrueForge (id above) — `agent/agent.json` in this repo is the source that produced it; keep them in sync by hand until/unless TrueForge grows an update-from-file path.

## 2026-08-27 15:20 — Diagnose Gemini 429s, add K2 Think as a fallback provider, switch the orchestrator to it

- **File(s):** `agent/agent.json`; TrueForge server-side resources (new model provider `k2think`, updated agent `babelforge` id `01m11cy53betkdh2kkzydcqyed`) — no other repo files
- **Action:** Ran a real turn against the `babelforge` agent (`gemini-3-1-pro-preview`) and a second inline-spec turn against `gemini-3-6-flash` — both failed identically with `429: "Your prepayment credits are depleted."`. This is Gemini's separate Prepay credit balance (distinct from general Cloud billing credits, which the account does have) being empty, not a rate-limit tier or preview-model issue as first guessed. Registered the user's K2 Think key as a `custom` OpenAI-compatible provider named `k2think` (`base_url: https://api.k2think.ai/v1`, model `MBZUAI-IFM/K2-Think-v2` exposed as `k2-think-v2`) via `POST /api/v1/settings/model-providers` — the raw key was written to a scratchpad temp file outside the repo, POSTed, then the temp file deleted immediately; the key is never in this repo. Tested it with a real turn — succeeded (`status: done`, real token usage, reasoning tokens present). Switched `agent/agent.json`'s `model.name` to `"k2think/k2-think-v2"` and updated the live `babelforge` agent to match.
- **Reasoning:** The Gemini Prepay balance needs the user to top up in AI Studio directly — nothing fixable from here. K2 Think is already connected, tested working end-to-end, and unblocks the orchestrator immediately. Swap back to Gemini (edit `model.name` back) once Prepay credits are topped up, if preferred — nothing else in the agent spec depends on which provider is active.

## 2026-08-27 15:22 — K2 Think breaks on any multi-step turn; single-shot only

- **File(s):** none — a finding, not a repo change (`agent/agent.json` still names `k2think/k2-think-v2`; not reverted, see below)
- **Action:** Ran a real smoke-test turn against the live `babelforge` agent (sandbox exec + list-skills + describe-next-steps — a prompt designed to force at least one tool call, since real orchestration always needs that). It failed: `400 — "messages.2.assistant.reasoning_content: property 'messages.2.assistant.reasoning_content' is unsupported"`. K2 Think's completions include a `reasoning_content` field (confirmed in the earlier single-shot test: 399 of 403 output tokens were reasoning tokens), but its API rejects that same field when it's replayed back as conversation history on the next call within a multi-step turn — which every real tool-calling turn requires. TrueForge's generic "custom OpenAI-compatible provider" client doesn't strip it before resending, and there's no setting in TrueForge's UI to control this. Confirmed via search this is a known class of bug (other harnesses — opencode, zed, goose — hit the mirror-image version of it against Kimi K2, which instead *requires* `reasoning_content` be present on replay). Not something fixable from our side.
- **Reasoning:** This means K2 Think can answer a single plain-text prompt but cannot drive the actual agent loop — sandbox use, skills, MCP tools all require multi-step turns. Left `agent/agent.json` pointed at `k2think` rather than reverting, since the choice is the user's to make (wait on Gemini Prepay top-up vs. try another provider) — this entry is the record of why it's blocked, not a decision to abandon it.
