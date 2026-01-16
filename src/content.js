/**
 * Realistic file edits and commit messages for practice commits.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

const TRACKED_FILES = [
  "notes.txt",
  "practice.js",
  "ideas.md",
  "log.txt",
  "snippets.js",
];

const COMMIT_MESSAGES = [
  "updated notes",
  "js practice",
  "worked on array methods",
  "small improvements",
  "added examples",
  "updated practice log",
  "learned promises",
  "practice commit",
  "refined snippets",
  "notes cleanup",
  "more loop practice",
  "tried map and filter",
  "fixed typo in notes",
  "evening study session",
  "quick revision",
];

const NOTE_LINES = [
  "Reviewed forEach vs map — map returns a new array.",
  "Destructuring: const { name, age } = user works well for objects.",
  "Spread operator copies arrays without mutating the original.",
  "Truthy/falsy: empty string and 0 are falsy in conditions.",
  "Template literals make string building much cleaner.",
  "Optional chaining (?.) avoids crashes on undefined nested keys.",
  "Set keeps unique values — handy for deduping lists.",
  "JSON.parse always needs try/catch when reading unknown input.",
];

const IDEA_LINES = [
  "- Build a tiny todo CLI with readline",
  "- Practice fetch + async/await with a public API",
  "- Rewrite old callbacks as promises",
  "- Compare reduce vs manual loops for sums",
  "- Add JSDoc comments to practice functions",
];

const LOG_LINES = [
  "Session: arrays and objects — 45 min",
  "Session: promises basics — 30 min",
  "Session: string methods — 20 min",
  "Session: debugging with console — 25 min",
  "Session: git workflow refresh — 15 min",
];

const JS_SNIPPETS = [
  "// Sum numbers in an array\nconst total = [1, 2, 3].reduce((a, n) => a + n, 0);\n",
  "// Filter even values\nconst evens = [1, 2, 3, 4].filter((n) => n % 2 === 0);\n",
  "// Promise example\nconst wait = (ms) => new Promise((r) => setTimeout(r, ms));\n",
  "// Object keys\nconst keys = Object.keys({ a: 1, b: 2 });\n",
  "// Safe default\nconst name = user?.profile?.name ?? 'guest';\n",
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomMessage() {
  return pick(COMMIT_MESSAGES);
}

function randomFile() {
  return pick(TRACKED_FILES);
}

/**
 * Append a small, meaningful chunk to one practice file.
 * @param {string} filename
 */
function appendToFile(filename) {
  const filePath = path.join(ROOT, filename);
  const stamp = new Date().toISOString().slice(0, 19).replace("T", " ");

  let addition = "";

  if (filename === "notes.txt") {
    addition = `\n[${stamp}] ${pick(NOTE_LINES)}\n`;
  } else if (filename === "ideas.md") {
    addition = `\n${pick(IDEA_LINES)}\n`;
  } else if (filename === "log.txt") {
    addition = `${pick(LOG_LINES)} (${stamp})\n`;
  } else if (filename === "practice.js" || filename === "snippets.js") {
    addition = `\n${pick(JS_SNIPPETS)}`;
  }

  fs.appendFileSync(filePath, addition, "utf8");
}

/**
 * Create starter files if this is a fresh clone/folder.
 */
function ensureStarterFiles() {
  const starters = {
    "notes.txt":
      "# Practice Notes\n\nStarted tracking small JavaScript learnings here.\n",
    "practice.js":
      "// Main practice scratch file\n\nfunction greet(name) {\n  return `Hello, ${name}`;\n}\n",
    "ideas.md":
      "# Ideas\n\nThings to practice next.\n",
    "log.txt": "# Practice log\n\n",
    "snippets.js": "// Reusable snippets collected during practice\n",
  };

  for (const file of TRACKED_FILES) {
    const filePath = path.join(ROOT, file);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, starters[file], "utf8");
    }
  }
}

/**
 * Pick a file and append content for the next commit.
 * @param {boolean} [dryRun=false]
 * @returns {{ file: string, message: string }}
 */
function prepareChange(dryRun = false) {
  const file = randomFile();
  const message = randomMessage();

  if (!dryRun) {
    appendToFile(file);
  }

  return { file, message };
}

module.exports = {
  TRACKED_FILES,
  ensureStarterFiles,
  prepareChange,
  randomMessage,
};
