---
name: babelforge-approval-gates
description: How to present a pending approval gate (git push, EAS build, store submit) to the user — the UX contract on top of TrueForge's require_approval_for_tools mechanism.
---

# Approval gates

TrueForge's `require_approval_for_tools` (set in `agent/agent.json` on the `github` and `expo` MCP servers) is the *mechanism* that pauses execution. This skill is the *playbook* for what the agent shows the user during that pause — Babelforge's zero-unreviewed-irreversible-actions goal (P0, `Babelforge-PRD.md` §02) depends on the pause being impossible to miss, not just technically present.

## Before asking

Show, don't just announce:

- **git push / PR:** the diff or file list about to be pushed, the target branch, the commit message.
- **EAS build:** which platform(s), which build profile, that this spends build minutes.
- **Store submit:** which store, which build artifact, that this is public and hard to undo.

## The ask

One clear question, not a wall of text: *"Push this to `main`?"* / *"Run an EAS build for iOS?"* / *"Submit build #12 to TestFlight?"* — with an obvious Approve/Decline, matching TrueForge's chat-UI Allow/Deny on the gated tool call.

## Waiting state

While paused, the UI must visibly say so — not just go quiet. A judge or user watching the demo should be able to tell "the agent stopped and is waiting for me" apart from "the agent is still thinking."

## On decline

A declined gate leaves the repo and any store listing exactly as they were — no partial push, no half-submitted build. Say what didn't happen, plainly.

## Never skip this for

Anything on `require_approval_for_tools` in `agent/agent.json`: repo write/push, `build_run`, `build_submit`. If a new MCP tool is added later that spends money, publishes something public, or is hard to reverse, gate it the same way — don't wait to be asked.
