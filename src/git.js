/**
 * Git helpers: init, remote check, dated commits, push.
 */

const { execSync, spawnSync } = require("child_process");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const EXPECTED_REMOTE =
  "https://github.com/krishkapuriya04/krish-practice.git";

function run(command, options = {}) {
  return execSync(command, {
    cwd: ROOT,
    stdio: options.silent ? "pipe" : "inherit",
    encoding: "utf8",
    ...options,
  });
}

function runSilent(command) {
  return run(command, { silent: true }).trim();
}

function isGitRepo() {
  try {
    runSilent("git rev-parse --is-inside-work-tree");
    return true;
  } catch {
    return false;
  }
}

function initRepo() {
  if (!isGitRepo()) {
    console.log("Initializing new git repository...");
    run("git init");
    run("git branch -M main");
  }
}

function getRemoteUrl() {
  try {
    return runSilent("git remote get-url origin");
  } catch {
    return "";
  }
}

/**
 * Make sure origin points at krish-practice on GitHub.
 */
function ensureRemote() {
  const current = getRemoteUrl();

  if (!current) {
    console.log(`Adding remote origin -> ${EXPECTED_REMOTE}`);
    run(`git remote add origin ${EXPECTED_REMOTE}`);
    return;
  }

  if (!current.toLowerCase().includes("krish-practice")) {
    throw new Error(
      `Remote origin is "${current}" but expected a URL containing "krish-practice".\n` +
        `Fix with: git remote set-url origin ${EXPECTED_REMOTE}`,
    );
  }

  console.log(`Remote OK: ${current}`);
}

/**
 * Format date the way git expects for author/committer env vars.
 * @param {Date} date
 * @returns {string}
 */
function formatGitDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  const s = pad(date.getSeconds());

  // Use local timezone offset so times look natural on the graph
  const offsetMin = -date.getTimezoneOffset();
  const sign = offsetMin >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMin);
  const offH = pad(Math.floor(abs / 60));
  const offM = pad(abs % 60);

  return `${y}-${m}-${d}T${h}:${min}:${s}${sign}${offH}${offM}`;
}

/**
 * Stage all changes and create one commit with backdated metadata.
 * @param {string} message
 * @param {Date} when
 * @param {boolean} dryRun
 * @param {string[]|null} files optional paths to stage (default: all)
 */
function datedCommit(message, when, dryRun = false, files = null) {
  const dateStr = formatGitDate(when);

  if (dryRun) {
    console.log(`[dry-run] ${dateStr} | ${message}`);
    return;
  }

  if (files && files.length > 0) {
    for (const file of files) {
      run(`git add -- "${file}"`, { silent: true });
    }
  } else {
    run("git add -A", { silent: true });
  }

  const env = {
    ...process.env,
    GIT_AUTHOR_DATE: dateStr,
    GIT_COMMITTER_DATE: dateStr,
  };

  const result = spawnSync("git", ["commit", "-m", message], {
    cwd: ROOT,
    stdio: "inherit",
    env,
  });

  if (result.status !== 0) {
    throw new Error(`git commit failed for message: ${message}`);
  }
}

/**
 * Push all local commits to GitHub.
 * @param {boolean} dryRun
 */
function pushToGitHub(dryRun = false) {
  if (dryRun) {
    console.log("[dry-run] Would run: git push -u origin main");
    return;
  }

  console.log("\nPushing commits to GitHub (this may take a minute)...");
  run("git push -u origin main");
}

module.exports = {
  EXPECTED_REMOTE,
  initRepo,
  ensureRemote,
  datedCommit,
  pushToGitHub,
  isGitRepo,
};
