#!/usr/bin/env node
// PreToolUse hook (Bash): only acts on `git commit`, blocks unless
// DECISIONS.md is staged alongside the code it explains. See CLAUDE.md.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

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
const command = input.tool_input?.command ?? "";

if (!/\bgit\s+commit\b/.test(command)) allow();

let staged = "";
try {
  staged = execSync("git diff --cached --name-only", { encoding: "utf8" });
} catch {
  allow(); // not a git repo / no staged diff available — nothing to gate
}

if (!staged.split(/\r?\n/).includes("DECISIONS.md")) {
  deny(
    "DECISIONS.md is not staged. Run `git add DECISIONS.md` so the decision log lands in the same commit as the code it explains — see CLAUDE.md."
  );
}

allow();
