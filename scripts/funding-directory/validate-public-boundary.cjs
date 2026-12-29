#!/usr/bin/env node
/**
 * Prevent internal research files from being reintroduced into the public
 * Swayphics Insights repository. The private registry belongs in the separate
 * Swayphics-Insights-Research repository.
 */
const { execFileSync } = require("node:child_process");

let trackedFiles;
try {
  trackedFiles = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
} catch (error) {
  console.error("Unable to inspect tracked repository paths with git ls-files.");
  console.error(error.message);
  process.exit(2);
}

const forbidden = trackedFiles.filter(file => /(^|\/)research(\/|$)/i.test(file));
if (forbidden.length > 0) {
  console.error("Public/private repository boundary violation: research paths are not allowed in this public repository.");
  for (const file of forbidden) console.error(` - ${file}`);
  console.error("Keep internal research in NtandoSway7929/Swayphics-Insights-Research.");
  process.exit(1);
}

console.log(`Public/private repository boundary: PASS (${trackedFiles.length} tracked files checked).`);
