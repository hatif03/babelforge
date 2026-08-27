# TrueForge Integration

How Babelforge's orchestrator maps onto TrueForge, and how the mobile-preview + QR loop works. This is the design reference for the next plan (wiring the real orchestrator); nothing here is running code yet.

## What TrueForge is

An open-source agent harness — the runtime layer that turns an LLM into a working agent ([trueforge.dev/introduction](https://trueforge.dev/introduction)). Three layers:

- **Core server** — the agent loop: receives messages, calls the model, routes tool calls, streams responses, pauses for human approval on gated actions.
- **HTTP API + TypeScript SDK** (`@truefoundry/trueforge-core`) — REST + SSE, interactive docs at `/api/v1/docs`.
- **Chat UI + UI SDK** (`@truefoundry/trueforge-ui`) — a bundled chat interface, or an embeddable React UI SDK for a custom frontend like Babelforge's.

Key architectural traits: **sandbox-as-tool** (a sandbox provisions only when code execution is needed — cheap non-code turns, concurrent runs), **subagents** for context management on long tasks, **MCP servers** for tools, **approval gates** for anything sensitive.

Run it locally: `npx @truefoundry/trueforge` (Node 22+, SQLite). Hosted mode adds Postgres + Redis via Docker Compose or Helm.

## Agent definition schema (`agent.json`)

Confirmed from [trueforge.dev/create-agent/overview](https://trueforge.dev/create-agent/overview) and a real cookbook example ([`security-auditor/agent.json`](https://github.com/truefoundry/trueforge/tree/examples/agent-cookbook/examples/security-auditor)):

| Field | Type | Notes |
|---|---|---|
| `model` | object | `{"name": "provider/model-id"}` + optional `temperature`, `max_tokens`, `reasoning_effort` |
| `instructions` | string | System prompt |
| `mcp_servers` | array | `{"name", "enable_tools", "preload", "require_approval_for_tools"}` — `name` must match a connector already registered in the UI |
| `skills` | array | `{"name"}` — requires `config.sandbox.enabled: true` |
| `config` | object | `dynamic_sub_agents`, `generative_ui`, `sandbox`, etc. |
| `response_format`, `messages` | — | not used by Babelforge |

**Approval gates:** `require_approval_for_tools` on an MCP server pauses the run and shows the tool name + arguments in the chat UI with Allow/Deny. Defaults already gate anything tagged `@write`/`@destructive`; override with `@all`, specific tool names, or `@write`/`@destructive` selectors.

## MCP servers Babelforge needs

MCP servers are registered once via **TrueForge UI → Settings → Connectors** ([trueforge.dev/mcp-servers](https://trueforge.dev/mcp-servers)) — catalog pick, custom URL, or OAuth. Not a config file; `agent.json` only references a connector by the name given at registration. Two to register:

1. **`github`** — from the built-in catalog. Gate `push`/PR-open tools.
2. **`expo`** — custom connector, endpoint `https://mcp.expo.dev/mcp`, Streamable HTTP, OAuth (sign in with an Expo account) — [docs.expo.dev/mcp](https://docs.expo.dev/mcp/). Gate `build_run` and `build_submit`.

Expo's MCP tool surface (relevant subset): `read_documentation`/`search_documentation`/`learn` (docs), `add_library` (deps), `build_list`/`build_info`/`build_logs`/`build_run`/`build_submit` (EAS), `workflow_*` (CI/CD), `appstore_reviews`/`playstore_reviews`/`*_crashes` (post-launch), and — worth noting since it updates what the PRD assumed — **device automation tools built directly in**: `automation_tap`, `automation_take_screenshot`, `automation_find_view`, `collect_app_logs`, `open_devtools`. This overlaps with the separately-recommended `agent-device` (Callstack) toolkit from the PRD; either covers the P1 qa-agent loop, Expo's own MCP tools are one fewer moving part.

## Skills Babelforge needs

Skills are git-backed `SKILL.md` packs, registered as a source in TrueForge Settings, then attached to an agent by name (requires `config.sandbox.enabled: true`).

**Reuse, don't rewrite** — Expo publishes 18 SDK skills + 6 EAS skills at [github.com/expo/skills](https://github.com/expo/skills) ([docs.expo.dev/skills](https://docs.expo.dev/skills/)). Register that repo as a skill source and attach by name:

- `expo-router` — file-based navigation
- `expo-native-ui` — Apple HIG / Jetpack Compose styling
- `expo-project-structure`, `expo-design-system` — scaffolding conventions
- `eas-app-stores` — store submission
- `eas-workflows` — CI/CD YAML (P1)
- `eas-simulator` — cloud simulator fallback (P1, see below)

(For this Claude Code session's own authoring — not the shipped agent — the same pack installs via `/plugin install expo@claude-plugins-official`.)

**Babelforge-specific** (the 3 packs in `skills/`, below) — only the parts genuinely unique to this product; everything reusable stays reused.

## Mobile preview + QR, concretely

Two preview paths, both free from Expo SDK 50+ (no custom rendering engine needed):

1. **Real device, via QR.** Sandbox runs `expo start --tunnel`. Tunnel mode exposes the Metro bundler over a public URL; Expo Go scans a QR code pointing at it and previews live, from anywhere, over cellular. The web UI needs to: capture the tunnel URL from the sandbox's stdout/API, QR-encode it (any small JS QR-encoder, client- or server-side), render it as an `<img>`/inline SVG next to the chat.
2. **No phone needed, in-browser.** Same sandbox also runs `expo start --web` — SDK 50+ ships `react-native-web` by default, so this "just works" via Metro with no separate setup. The web target's dev-server URL gets iframed into a phone-frame mock in Babelforge's own UI, giving an always-available preview even when nobody has a phone handy.
3. **P1 fallback:** the `eas-simulator` skill runs the app on a remote cloud-hosted iOS/Android simulator — useful when a judge or user has neither a phone nor wants the web-preview limitations (no real touch/gesture fidelity).

This is genuinely Babelforge glue (which mode to run when, how the web UI consumes both) — captured as `skills/babelforge-mobile-preview/SKILL.md`.

## Open questions (carried from the PRD, blocking the next plan, not this one)

- Apple Developer Program + Google Play Console accounts — created yet?
- Does Expo MCP's paid-plan-gated `search_documentation` matter, or is free `read_documentation` enough?
- Final model choice for the TrueForge orchestrator, and rate/budget headroom.
