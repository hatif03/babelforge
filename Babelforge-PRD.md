# Babelforge — Product Requirements Document

*An any-language, prompt-to-published mobile app builder — orchestrated by TrueForge, and built on top of Expo's own agent-native tooling rather than reinventing it.*

**Draft · v1** · Owner: Azim · For: TrueForge Hackathon · Updated Aug 26, 2026

---

## 01. Problem Statement

Turning a plain-language idea into a real, installable mobile app still means stitching together a code generator, a React Native/Expo project, a device preview, a build pipeline, and two separate app store submission flows — each with its own tooling and failure modes. Existing "prompt to app" builders either stop at a toy preview with no path to a real store listing, or hide so much behind automation that a mistake (a bad commit, a premature store submission) becomes irreversible before a person notices. Non-English-first builders are underserved specifically: RTL languages are usually bolted on late, if at all.

The people this affects: independent builders and small teams who can describe an app but don't want to hand-configure Expo, EAS, and two app store consoles from scratch, and who currently have no tool that treats "pause before shipping" as a first-class feature rather than an afterthought.

## 02. Goals

1. **A complete prompt→preview loop.** A first-time user can describe an app and see it running on a real device via Expo Go inside a single session, with no manual Expo/EAS setup.
2. **Zero unreviewed irreversible actions.** 100% of tool calls that push code, spend build minutes, or submit to a store pause for explicit human approval before they execute.
3. **Genuine multi-language support.** The app generates correct locale files and layout direction (RTL or LTR) for at least three language pairs, driven by what the prompt names — not hardcoded to Arabic/English.
4. **Clean, reviewed code by construction.** Every generated PR passes through Qodo with no unresolved High-severity findings by submission time.
5. **A stranger can run it.** Someone who has never seen the project can clone the repo and reach a working local build within roughly 10 minutes using only the README.

## 03. Non-Goals

Trimmed to the three things that stay out of scope on their own merits, not because of the hackathon clock. Everything that used to sit here — accounts & workspaces, bare-workflow/native modules, the full template gallery — has moved into the **Phase 2 roadmap** (section 07) as real, specified work, not an abandoned idea.

- **Hand-rolled App Store Connect / Google Play Developer API integration.** *Expo's MCP server already exposes build, submit, and review/crash tools for both stores. Building a second, worse path to the same APIs isn't a feature — it's duplicate maintenance surface with no upside.*
- **Fastlane integration.** *Fastlane solves the same problem EAS Build/Submit already solves for an Expo-managed project. Running both means two sources of truth for one deploy pipeline.*
- **Guaranteeing App Store / Play Store review approval.** *This isn't a scoping choice — it's not ours to promise. What we can do instead is reduce the odds of rejection; see the review-readiness pre-flight in the Phase 2 roadmap.*

## 04. Users

**The builder** — Someone with an app idea and little patience for Xcode, Android Studio, or app-store console setup. Wants to describe the app, watch it get built, and end up with something installable — in whatever language their users speak.

**The hackathon judge** — Reviewing many submissions quickly. Needs to see, within a ~3 minute video, that TrueForge is doing real work: a real tool call, code actually executing, and a visible pause before something irreversible happens.

## 05. User Stories

**Builder**
- As a builder, I want to describe my app and its target languages in one prompt so that I don't have to configure i18n or RTL support by hand.
- As a builder, I want to see my app running on my own phone within minutes so that I can judge whether the generated app is actually right before I commit to it.
- As a builder, I want to be asked to confirm before any code is pushed or any store submission happens so that a bad generation never silently becomes a live release.
- As a builder, I want the tool to actually tap through my app and catch a broken screen before I do so that I'm not the one discovering a crash after approving a push.
- As a builder, I want to see my app's crash reports and store reviews after it ships so that I have a reason to keep coming back to the tool instead of switching to the store console directly.

**Judge**
- As a judge, I want to watch the agent reach a real external tool, run generated code in a sandbox, and pause for approval, all inside one short demo, so that I can verify TrueForge is the actual runtime and not decoration.
- As a judge, I want to open one linked pull request and see Qodo's review on it, with any High-severity finding addressed or explained, so that I can verify the code-quality requirement was met.

## 06. Tool & Ecosystem Strategy

The instruction that shaped this build: stop treating Expo/EAS as something to wrap from scratch. Expo publishes its own MCP server, its own agent skill packs, and points builders to Callstack's `agent-device` toolkit for live testing — built for exactly this job. TrueForge's role is orchestration, sandboxing, and the approval gate; this ecosystem supplies the domain knowledge, the real tool calls, and now the testing loop.

| Capability needed | Source | How it's wired in | Approval gate |
|---|---|---|---|
| Idiomatic Expo/React Native code patterns | Expo Skills (official) | `expo-router`, `expo-native-ui`, `expo-design-system` loaded as preloaded context on the code-agent subagent | No — read-only |
| Live docs, so the model isn't working from stale training data | Expo MCP server | `read_documentation`, `learn` | No — read-only |
| Add a library correctly for the SDK version | Expo MCP server | `add_library` | No — reversible, local |
| Scaffold project, write files, run the dev server | TrueForge native (sandbox + filesystem) | TrueForge sandbox executes `create-expo-app`, installs deps, runs `expo start --tunnel` | No — local, disposable |
| Commit, push, open a PR | GitHub MCP server | Standard commit/push/PR tools | **Yes** — before push |
| Trigger a cloud build | Expo MCP server | `build_run` | **Yes** — spends build minutes |
| Check build status / read logs | Expo MCP server | `build_list`, `build_info`, `build_logs` | No — read-only |
| Submit to the App Store / Play Store | Expo MCP server | `build_submit` | **Yes** — the flagship gate |
| CI/CD on future pushes | Expo Skills + MCP | `eas-workflows` skill, `workflow_create` / `workflow_run` | **Yes** — before first run |
| Post-launch reviews & crash reports | Expo MCP server | `appstore_reviews`, `playstore_reviews`, `testflight_crashes`, `playstore_crashes` | No — read-only |
| Reply to a store review | Expo MCP server | `appstore_reply_review` | **Yes** — public, hard to unsay |
| Demo without depending on a judge's phone | Expo Skills | `eas-simulator` (remote cloud simulator) — P1 | No |
| See and interact with the running app — tap, type, scroll, gestures, deep links, alerts — like a real tester | `agent-device` (Callstack, MIT, Expo's own recommended toolkit) | qa-agent runs it in MCP mode (`agent-device mcp`) against the live sandbox preview; reads accessibility snapshots, acts on refs | No — interacts, doesn't ship |
| Catch what a screenshot alone would miss — slow renders, re-render storms, crashes, network failures | `agent-device` | Component/hook profiling and network/log capture over Metro's DevTools protocol | No — read-only |
| Turn a QA pass into a repeatable regression test | `agent-device` + Maestro | Sessions record as deterministic `.ad` scripts, or export to Maestro YAML for the `eas-workflows` CI | No |
| Framework-level debug logs and devtools during that same loop | Expo MCP server | `collect_app_logs`, `open_devtools`, `expo_router_sitemap` | No — read-only |
| Code review before merge | Qodo (required) | Attached to the repo from day one; reviews every PR | n/a — review, not action |

*Net effect: the only custom "mobile tooling" Babelforge has to build is the multi-language/RTL resolver and the approval-gate UI itself. Everything else — build, submit, observe, and now test — is someone else's agent-native tooling, wired in rather than reinvented. `agent-device` in particular isn't a generic mobile-automation add-on; it's the toolkit Expo's own agent documentation points builders to, which makes it the safer default over a general-purpose alternative like `mobile-mcp`.*

## 07. Requirements

### Must-Have — P0

**P0 — Prompt-to-preview loop**
TrueForge orchestrates a scaffold-agent and code-agent, preloaded with core Expo Skills, to turn one prompt into a running Expo project.
- Given a prompt describing an app and 1+ target languages, the agent scaffolds an Expo project and writes at least two real, navigable screens.
- The sandbox installs dependencies and starts the dev server without manual intervention.
- A QR code from the sandbox opens the app in Expo Go on a real device.

**P0 — Multi-language & RTL resolution**
Language handling is driven by a small metadata table, not hardcoded to any single language.
- Naming any of a supported language list in the prompt produces correct locale files for that language.
- Languages flagged RTL in the metadata table (at minimum Arabic, Hebrew, Urdu) render mirrored layouts automatically.
- Adding a new language to the metadata table requires no code changes elsewhere.

**P0 — Approval gate on irreversible actions**
Every tool call marked "Yes" in the ecosystem table above pauses for explicit human sign-off, with the pending state visible in the UI.
- Git push, EAS build trigger, and store submission all pause and display what is about to happen before it happens.
- The agent cannot proceed past a gated call without an explicit approve action from the user.
- A rejected/declined gate leaves the repo and store listing unchanged.

**P0 — GitHub + Qodo integration**
Source control and code review are live from the first commit, not added at the end.
- Qodo is connected to the repo before the first PR is opened.
- At least one real PR is merged with a completed Qodo review linked from the README.
- Any High-severity finding is either fixed or dismissed with a written reason in the README.

### Nice-to-Have — P1

**P1 — Closed-loop visual QA**
A qa-agent uses `agent-device` (Expo's own recommended toolkit, built by Callstack) to actually operate the generated app — not just check that it compiles — and hands failures back to the code-agent before anything reaches the approval gate. If only one P1 gets built, this is the one: it's the strongest evidence of "technical excellence and reliability" a judge can watch happen live.
- After each code-agent pass, the qa-agent opens the app, reads an accessibility snapshot, and taps through the primary user flow named in the prompt.
- A broken screen (crash, blank render, obviously missing content, a slow/re-rendering component) is caught and routed back to the code-agent automatically, without a human being asked to notice it first.
- The pass is recorded as a replayable script (or exported as a Maestro flow) so it becomes a regression check on the CI workflow, not a one-time run.

**P1 — Post-launch dashboard**
Surface Expo MCP's read-only tools so Babelforge is useful after the first ship, not just during it.
- Build history, store reviews, and crash reports are viewable inside Babelforge without leaving the app.

**P1 — Judge-proof demo via remote simulator**
Use the `eas-simulator` skill so the live demo doesn't depend on a judge owning a compatible phone.
- The preview pane can show a cloud-hosted simulator as a fallback to the QR/Expo Go path.

**P1 — CI/CD workflow generation**
Use the `eas-workflows` skill to generate a PR-triggered build workflow for the user's new app.
- A generated YAML workflow builds the app automatically on future pushes, itself gated on first activation.

**P1 — Download, rollback, remix**
Round out the "full mobile code studio" feel from the reference app, at reduced scope.
- Project can be exported as a zip.
- Commit history is visible with a one-click restore to any prior commit.
- A small, curated set (2–3) of starter templates can be remixed.

### Phase 2 — The Full Studio (P2)

Not cut, sequenced. The hackathon submission is Phase 1 (the P0/P1 above); this is what "the go-to application for building mobile apps" requires beyond it, specified in enough detail to build against once Phase 1 ships.

**P2 — Accounts, workspaces & usage billing**
Real accounts so Babelforge is a product people come back to, not a single hackathon session. Workspaces group multiple generated apps under one team; billing meters the two costs that actually scale with use.
- Sign-up/login, with a workspace that groups multiple generated apps under one team.
- Usage-based billing tied to EAS build minutes consumed and orchestrator token spend, shown to the account owner before it's incurred, not just after.
- Role-based access so a workspace admin — not only the original builder — can review and clear approval gates.

**P2 — Bare workflow & native module authoring**
Teams that outgrow Expo's managed workflow shouldn't have to leave Babelforge. The `expo-module` skill already teaches Swift/Kotlin native-module patterns.
- A project can be ejected to bare workflow from within Babelforge without losing its build/deploy history.
- The code-agent scaffolds a native module using the `expo-module` skill when a requested capability has no managed-workflow equivalent.
- The approval gate extends to native build/signing/entitlement changes — these carry their own irreversibility and shouldn't slip through under the existing gates.

**P2 — Store review readiness pre-flight**
Babelforge can't control Apple's or Google's decision, but it can catch the reasons review actually fails before submission — missing privacy manifests, broken screenshots, disallowed API usage — the categories behind most first-pass rejections.
- Before `build_submit` is offered at the approval gate, a review-agent checks the build against a maintained list of common rejection reasons.
- Any failed check is surfaced next to the approval prompt, never silently passed through.
- This is presented to the user explicitly as risk-reduction, never as a guarantee of approval.

**P2 — Full remix gallery & designed rollback UI**
Phase 1 ships a small curated template set and a raw git log (see the P1 requirement above); this is that same idea at full scope.
- An open, community-contributable template gallery, not a fixed curated set.
- A designed commit-history view with one-click restore, replacing the raw log.

**P2 — Companion web/API via `eas-hosting`**
Once the mobile app exists, many builders also want a companion web app or API — `eas-hosting` (Cloudflare Workers) covers this without leaving the Expo/EAS ecosystem.
- From an existing generated app, a user can request a companion web build or API route deployed via `eas-hosting`.
- That deployment follows the same approval-gate pattern already established for store submission.

## 08. Success Metrics

**Leading indicators**
- Prompt→working preview completion rate across test runs: target ≥ 90%
- Irreversible tool calls that hit an approval gate: target 100%
- Time from prompt to first device preview: target < 5 min
- Clone-to-running-locally time for a first-time reader of the README: target < 10 min

**Lagging indicators** (if this continues past the hackathon)
- Apps actually published to a live store listing via Babelforge
- Weekly returning builders using the post-launch dashboard
- Share of builds in a non-English-primary language pair

## 09. Open Questions

- **[Blocking — Azim]** Do we already have an Apple Developer Program membership and a Google Play Console developer account, or do both need to be created before Day 3? Account creation/approval delays could cut into the deploy-pipeline day.
- **[Blocking — engineering]** Does the Expo MCP server's paid-plan-gated `search_documentation` tool matter for this build, or is the free `read_documentation` enough on its own? Affects whether an EAS paid plan is needed at all.
- **[Open — Azim]** Which model backs the TrueForge orchestrator, and is there enough API budget/rate headroom for four full days of agent runs?
- **[Open — Azim]** Is the final product name staying "Babelforge," or does it change once the multi-language angle is locked in?
- **[Open — Azim]** How many language pairs get full RTL/LTR verification for the demo — three, as scoped in the goals, or more if time allows?
- **[Open — engineering]** `agent-device` supports device clouds and remote proxies specifically so it doesn't need a local toolchain — but Android still wants `adb` + an SDK, and iOS still wants a Mac with Xcode, for local/in-sandbox use. Since TrueForge's sandbox is very likely Linux, Android QA can probably run in-sandbox; iOS QA will need a device cloud or a remote proxy back to a Mac. Which one?

## 10. Timeline

Hard deadline: **Sunday Aug 30, 8:00 PM London (12:30 AM IST, Aug 31)**. Full day-by-day task breakdown lives in the companion document, *Babelforge — Build Plan & Tracker*.

- **Day 0 · Wed Aug 26** — Repo, Qodo, TrueForge running
- **Day 1 · Thu Aug 27** — Prompt→preview loop, Expo Skills wired in
- **Day 2 · Fri Aug 28** — Multi-language engine, GitHub gate
- **Day 3 · Sat Aug 29** — `agent-device` QA loop, EAS build + store submit gate
- **Day 4 · Sun Aug 30** — Freeze, demo video, submit
