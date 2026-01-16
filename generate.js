#!/usr/bin/env node
/**
 * krish-practice activity generator
 *
 * Creates ~300–400 backdated commits spread naturally across
 * the last 4 months, then pushes to GitHub.
 *
 * Usage:
 *   node generate.js           # generate + push
 *   node generate.js --dry-run # preview schedule only
 */

const { buildCommitSchedule, getDateRange } = require("./src/schedule");
const { ensureStarterFiles, prepareChange } = require("./src/content");
const {
  initRepo,
  ensureRemote,
  datedCommit,
  pushToGitHub,
} = require("./src/git");

const dryRun = process.argv.includes("--dry-run");

async function main() {
  console.log("krish-practice — contribution activity generator\n");

  if (dryRun) {
    console.log("DRY RUN: no commits or push will be made.\n");
  }

  ensureStarterFiles();

  if (!dryRun) {
    initRepo();
    ensureRemote();
  }

  const schedule = buildCommitSchedule();
  const { start, end } = getDateRange();

  console.log(
    `Planning ${schedule.length} commits from ${start.toDateString()} to ${end.toDateString()}...\n`,
  );

  let index = 0;

  for (const item of schedule) {
    index += 1;
    const { message } = prepareChange(dryRun);

    if (index % 25 === 0 || index === 1 || index === schedule.length) {
      console.log(`Commit ${index}/${schedule.length} — ${message}`);
    }

    datedCommit(message, item.when, dryRun);
  }

  console.log(`\nDone. Created ${schedule.length} commits in the plan.`);

  if (!dryRun) {
    pushToGitHub(false);
    console.log("\nAll commits pushed. Check your GitHub profile graph in a few minutes.");
  } else {
    pushToGitHub(true);
    console.log("\nRemove --dry-run when you are ready to create real commits.");
  }
}

main().catch((err) => {
  console.error("\nError:", err.message);
  process.exit(1);
});
