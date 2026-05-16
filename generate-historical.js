#!/usr/bin/env node
/**
 * Adds ONLY backdated 2024 (Jul–Dec) and 2025 commits.
 * Does not modify or recreate existing 2026 history.
 *
 * Usage:
 *   node generate-historical.js
 *   node generate-historical.js --dry-run
 */

const {
  build2024Schedule,
  build2025Schedule,
} = require("./src/historical-schedule");
const {
  ensureStarterFiles,
  prepareChange,
  TRACKED_FILES,
} = require("./src/content");
const {
  initRepo,
  ensureRemote,
  datedCommit,
  pushToGitHub,
} = require("./src/git");

const dryRun = process.argv.includes("--dry-run");

function countByYear(schedule, year) {
  return schedule.filter((item) => item.year === year).length;
}

function assertNo2026(schedule) {
  const bad = schedule.filter((item) => item.when.getFullYear() >= 2026);
  if (bad.length > 0) {
    throw new Error("Schedule includes 2026+ dates — aborted for safety.");
  }
}

async function main() {
  console.log("krish-practice — historical backfill (2024 & 2025 only)\n");

  if (dryRun) {
    console.log("DRY RUN: no commits or push will be made.\n");
  }

  ensureStarterFiles();

  const schedule2024 = build2024Schedule();
  const schedule2025 = build2025Schedule();
  const schedule = [...schedule2024, ...schedule2025];

  assertNo2026(schedule);

  const count2024 = countByYear(schedule, 2024);
  const count2025 = countByYear(schedule, 2025);

  console.log(`Planned ${count2024} commits for 2024 (Jul–Dec)`);
  console.log(`Planned ${count2025} commits for 2025`);
  console.log(`Total new commits: ${schedule.length}\n`);
  console.log("Existing 2026 commits are not modified.\n");

  if (!dryRun) {
    initRepo();
    ensureRemote();
  }

  let index = 0;

  for (const item of schedule) {
    index += 1;
    const { message } = prepareChange(dryRun);

    if (index % 20 === 0 || index === 1 || index === schedule.length) {
      console.log(
        `Commit ${index}/${schedule.length} [${item.year}] — ${message}`,
      );
    }

    datedCommit(message, item.when, dryRun, TRACKED_FILES);
  }

  console.log("\n--- Summary ---");
  console.log(`2024 commits added: ${count2024}`);
  console.log(`2025 commits added: ${count2025}`);
  console.log(`Total added: ${schedule.length}`);

  if (!dryRun) {
    try {
      pushToGitHub(false);
      console.log("Push: SUCCESS");
      console.log(
        "Commits: https://github.com/krishkapuriya04/krish-practice/commits/main",
      );
    } catch (err) {
      console.log("Push: FAILED");
      console.error(err.message);
      process.exit(1);
    }
  } else {
    pushToGitHub(true);
    console.log("Push: skipped (dry run)");
  }
}

main().catch((err) => {
  console.error("\nError:", err.message);
  process.exit(1);
});
