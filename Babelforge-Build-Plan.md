# Babelforge — Build Plan & Tracker

*TrueForge Hackathon*

A prompt-to-mobile-app builder for any language pair — not just Arabic — built with TrueForge as the actual agent runtime, not a cosmetic wrapper. Working name, swap freely.

**Solo · full-stack** · Started Wed Aug 26 · Due **Sun Aug 30, 8:00 PM London · 12:30 AM IST Aug 31**

---

## The Pivot From FlexVibe

FlexVibe (the reference app) is a strong product idea running on the wrong stack for this brief. Same core loop, rebuilt on the runtime the judges are actually scoring.

| FlexVibe (reference) | Babelforge (yours) |
|---|---|
| Orchestrated by K2 Think V2 via LangChain DeepAgents | Orchestrated by TrueForge — real MCP tool calls, sandboxed execution |
| Arabic + English only, RTL as the headline feature | Any language pair the prompt names; RTL/LTR resolved by a locale table, not hardcoded |
| No visible human-approval step before store deploy | Store deploy and git push both pause for explicit human sign-off |
| Not eligible for this hackathon as-is | Qodo-reviewed PRs from day one |

## Why This Fits The Brief

Mapped directly to what the rules require and what judges score.

- ✓ **A real tool reached** — GitHub MCP tool (commit, push, PR) + Expo MCP's EAS/store tools — not simulated.
- ✓ **Code run in the sandbox** — Expo scaffold, install, and dev server all execute inside TrueForge's isolated sandbox.
- ✓ **Pause before anything irreversible** — Git push and store submission both gate on a human approval — the single moment your demo should linger on.
- ✓ **Effective use of TrueForge + Qodo** — Multi-subagent orchestration (scaffold / code / i18n / qa / review) is TrueForge-native, not bolted on. Qodo wired from the first PR.

## Architecture, In Order

One prompt, four TrueForge subagents, real external tools, one gate before anything ships.

1. **Input** — prompt naming the app idea and target languages
2. **Orchestrator** — TrueForge runtime + chosen model
3. **Subagents** — scaffold-agent, code & i18n-agent, review-agent
4. **Sandbox** — Expo install & dev server, live preview
5. **qa-agent (P1)** — `agent-device` drives the live app, reports back before anything is offered for approval
6. **Approval gate** — git push / store submit, waits for you
7. **Output** — GitHub push · EAS build · Play Store / TestFlight

## Day By Day

Five days, today included.

### Day 0 — Foundation · Wed Aug 26 (today)

Get Qodo running before anything else — the rule is "from day one," and today is day one.

- [ ] Register for the hackathon; confirm solo entry
- [ ] Create the public GitHub repo, add a README skeleton
- [ ] Connect Qodo to the repo — required day one
- [ ] Run `npx @truefoundry/trueforge`, connect a model
- [ ] Lock the working name and scope: any-language prompt-to-app builder
- [ ] Scaffold a blank Expo / React Native target project

### Day 1 — Core Agent Loop · Thu Aug 27

One real path, end to end, before adding breadth.

- [ ] Give TrueForge an MCP filesystem tool that writes into the Expo project
- [ ] Wire the sandbox to install deps and run `expo start --tunnel`
- [ ] Prompt → agent writes 1–2 real screens → QR preview works on your phone
- [ ] Open your first real PR; get Qodo's review, resolve High findings
- [ ] Split into subagents (scaffold, code) so the plan is visibly explicit

### Day 2 — Multi-Language Engine & First Gate · Fri Aug 28

This is where you actually beat the reference app.

- [ ] Locale generation from named languages in the prompt (not hardcoded to Arabic)
- [ ] RTL/LTR resolved by a small language-metadata table (ar, he, ur → RTL)
- [ ] Add a GitHub MCP tool: commit, push, open PR
- [ ] Gate the push behind human approval — core requirement
- [ ] Add "download project as .zip" and a basic commit log view

### Day 3 — Deploy Pipeline · Sat Aug 29

The highest-value demo moment — make the pause impossible to miss.

- [ ] Wire `agent-device` (MCP mode) as a qa-agent that taps through the app and catches breakage before deploy
- [ ] Add an EAS build tool, run inside the sandbox
- [ ] Add Play Console internal-testing submission (more realistic than App Store review in a week)
- [ ] Gate both behind the same approval step, with an obvious "waiting for you" UI state
- [ ] Polish the frontend: prompt box, live agent trace, preview pane, deploy buttons

### Day 4 — Submit · Sun Aug 30 (deadline 8:00 PM London)

Freeze features early; the rest of the day is packaging.

- [ ] Feature freeze by early afternoon IST
- [ ] Record the ~3 min demo: prompt, agent trace, real tool call, sandbox run, the approval pause
- [ ] Finalize README: run instructions, linked reviewed PR(s), High-finding notes
- [ ] Scrub repo and video for keys and personal data
- [ ] Confirm repo is public, submit before deadline

## What's Phase 1 vs. What's Next

Nothing here is abandoned — it's sequenced. The companion document, *Babelforge PRD*, specifies the rest in full; this list is just what's realistic to have demoable by the one date that's genuinely fixed and outside anyone's control — Sun Aug 30, 8:00 PM London.

- Phase 1 ships a small curated template set; the open, community-contributable gallery is Phase 2.
- Phase 1 ships a raw git log; the designed rollback UI is Phase 2.
- Phase 1 ships Play Store internal testing for certain; TestFlight/App Store review happens too if the Apple account is sorted in time (see the PRD's open questions) — otherwise it's the first thing Phase 2 picks up.
- Phase 1 demos three languages well (e.g. English, Arabic, French); broader coverage is a content task against the same engine, not new engineering, so it grows continuously rather than waiting on a phase.

> **Non-negotiable for Phase 1 regardless:** the approval-gate demo, the Qodo-reviewed PR, and a sandbox preview that actually runs. These map straight onto disqualification criteria for the hackathon itself.

## Submission Checklist

- [ ] Public GitHub repo with a README someone else can actually run
- [ ] ~3 minute demo video
- [ ] README links ≥1 PR with a completed Qodo review
- [ ] High-severity Qodo findings fixed or dismissed with reasoning
- [ ] No API keys or personal data in repo or video
- [ ] Only personally-owned tools/accounts connected
- [ ] Built fresh this week, not a resurrected project
- [ ] Submitted before 8:00 PM London, Aug 30
