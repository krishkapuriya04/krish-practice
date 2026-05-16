# krish-practice

A small Node.js practice repository with notes, snippets, and a script that backfills realistic git history over the **last 4 months** (~300–400 commits).

## What this does

- Spreads commits across many days (some quiet, some busy)
- Uses random times between **9 AM and 11 PM**
- Sets `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE` for each commit
- Edits real files: `notes.txt`, `practice.js`, `ideas.md`, `log.txt`, `snippets.js`
- Verifies the remote URL contains `krish-practice`
- Pushes to `https://github.com/krishkapuriya04/krish-practice.git`

## Prerequisites

1. [Node.js 18+](https://nodejs.org/)
2. [Git](https://git-scm.com/)
3. GitHub account with access to this repo
4. Authentication for `git push` (HTTPS token or SSH key)

## Step-by-step commands

Open PowerShell or Terminal in this folder:

```bash
cd "d:\krish commits\krish-practice"
```

### 1. Preview the schedule (recommended first)

```bash
npm run generate:dry
```

This prints dates and messages **without** creating commits.

### 2. Generate commits and push

```bash
npm run generate
```

Or:

```bash
node generate.js
```

The script will:

1. Create starter files if missing
2. Run `git init` if needed
3. Check `origin` points at `krish-practice`
4. Create ~300–400 backdated commits
5. Run `git push -u origin main`

### 3. If remote is missing

```bash
git remote add origin https://github.com/krishkapuriya04/krish-practice.git
```

### 4. If you need to fix the remote URL

```bash
git remote set-url origin https://github.com/krishkapuriya04/krish-practice.git
```

## Verify on GitHub

1. Open https://github.com/krishkapuriya04/krish-practice
2. Click **Commits** — you should see hundreds of commits with varied dates
3. Open your profile → **Contributions** tab
4. The green graph may take **5–15 minutes** to refresh after push

## Project layout

```
krish-practice/
├── generate.js          # Main entry script
├── package.json
├── src/
│   ├── schedule.js      # Day/commit planning
│   ├── content.js       # File edits + messages
│   └── git.js           # Git init, commit, push
├── notes.txt
├── practice.js
├── ideas.md
├── log.txt
└── snippets.js
```

## Historical backfill (2024 & 2025 only)

Adds **new** backdated commits without touching existing 2026 history:

```bash
npm run generate:historical:dry   # preview
npm run generate:historical       # create + push
```

| Year | Range | Count |
|------|--------|-------|
| 2025 | Full year | 60–70 commits |
| 2024 | Jul–Dec only | 15–20 commits |

## Notes

- First run on an empty repo creates the full history locally, then pushes once.
- Re-running will add **more** commits. Use a fresh clone if you need to start over.
- Keep your GitHub token private; never commit `.env` files with secrets.

## License

MIT
