#!/usr/bin/env node

const { execSync } = require("child_process");

function run(cmd) {
  return execSync(cmd, { encoding: "utf-8" }).trim();
}

function bumpVersion(version, type) {
  const parts = version.split(".").map(Number);
  if (type === "major") {
    parts[0] += 1;
    parts[1] = 0;
    parts[2] = 0;
  } else if (type === "minor") {
    parts[1] += 1;
    parts[2] = 0;
  } else if (type === "patch") {
    parts[2] += 1;
  }
  return `v${parts.join(".")}`;
}

try {
  // Letzten Tag holen (oder v0.0.0, falls noch keiner existiert)
  let lastTag;
  try {
    lastTag = run("git describe --tags --abbrev=0");
  } catch {
    lastTag = "v0.0.0";
  }

  const commitMsg = run("git log -1 --pretty=%B");
  let bump = null;

  if (/BREAKING CHANGE/.test(commitMsg) || /!/.test(commitMsg.split("\n")[0])) {
    bump = "major";
  } else if (/^feat(\(.+\))?:/.test(commitMsg)) {
    bump = "minor";
  } else if (/^fix(\(.+\))?:/.test(commitMsg)) {
    bump = "patch";
  }

  if (!bump) {
    console.log("Keine Versionserhöhung notwendig für diesen Commit.");
    process.exit(0);
  }

  const currentVersion = lastTag.replace(/^v/, "");
  const newTag = bumpVersion(currentVersion, bump);

  console.log(`Commit: ${commitMsg}`);
  console.log(`Letzter Tag: ${lastTag}`);
  console.log(`Neuer Tag: ${newTag}`);

  run(`git tag ${newTag}`);
  run(`git push origin ${newTag}`);
} catch (err) {
  console.error("Fehler beim Erstellen des Tags:", err.message);
  process.exit(1);
}
