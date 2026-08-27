#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit): blocks unless DECISIONS.md was
// updated recently. See CLAUDE.md "Decision logging (mandatory)".
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const MAX_AGE_MINUTES = 15;

function allow() {
  process.stdout.write("{}");
  process.exit(0);
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    })
  );
  process.exit(0);
}

const input = JSON.parse(readFileSync(0, "utf8"));
const filePath = input.tool_input?.file_path ?? "";

if (filePath.replace(/\\/g, "/").endsWith("DECISIONS.md")) allow();

// ponytail: time-window heuristic, not true causal tracking (doesn't verify
// the DECISIONS.md entry actually describes *this* file) — acceptable
// because failing closed just costs an extra prompt, not correctness.
// Upgrade path: track touched-files-since-last-log-entry if this gets noisy.
let mtimeMs = 0;
try {
  mtimeMs = statSync(resolve(process.cwd(), "DECISIONS.md")).mtimeMs;
} catch {
  deny("DECISIONS.md not found. Create it with a File(s)/Action/Reasoning entry for this change first.");
}

const ageMinutes = (Date.now() - mtimeMs) / 60000;
if (ageMinutes > MAX_AGE_MINUTES) {
  deny(
    "DECISIONS.md hasn't been updated recently. Add an entry (File(s)/Action/Reasoning) for this change before writing code — see CLAUDE.md."
  );
}

allow();
