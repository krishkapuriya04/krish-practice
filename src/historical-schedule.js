/**
 * Backdated commit plans for 2025 and 2024 only (never 2026+).
 */

const YEAR_2025 = { min: 60, max: 70 };
const YEAR_2024 = { min: 15, max: 20 };

function pad(n) {
  return String(n).padStart(2, "0");
}

function dayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function eachDayInRange(start, end) {
  const days = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/**
 * @param {Date} day
 * @param {number} hourStart inclusive
 * @param {number} hourEnd inclusive
 */
function randomTimeOnDay(day, hourStart, hourEnd) {
  const span = hourEnd - hourStart;
  const hour = hourStart + Math.floor(Math.random() * (span + 1));
  const minute = Math.floor(Math.random() * 60);
  const second = Math.floor(Math.random() * 60);
  const when = new Date(day);
  when.setHours(hour, minute, second, 0);
  return when;
}

function streakIfDayUsed(activeDays, candidate) {
  const probe = new Set(activeDays);
  probe.add(dayKey(candidate));

  let streak = 1;
  const before = new Date(candidate);
  before.setDate(before.getDate() - 1);
  while (probe.has(dayKey(before))) {
    streak += 1;
    before.setDate(before.getDate() - 1);
  }

  const after = new Date(candidate);
  after.setDate(after.getDate() + 1);
  while (probe.has(dayKey(after))) {
    streak += 1;
    after.setDate(after.getDate() + 1);
  }

  return streak;
}

/**
 * Pick a day in range that keeps streaks short and respects per-day caps.
 */
function pickDay(daysPool, perDayCounts, activeDays, maxPerDay, maxStreak) {
  const tries = shuffle(daysPool).slice(0, 80);

  for (const day of tries) {
    const key = dayKey(day);
    const count = perDayCounts.get(key) || 0;
    if (count >= maxPerDay) continue;

    if (streakIfDayUsed(activeDays, day) > maxStreak) continue;

    return day;
  }

  return tries[0] || daysPool[0];
}

/**
 * 60–70 commits across 2025 with quiet months and no long streaks.
 * @returns {{ when: Date, year: number }[]}
 */
function build2025Schedule() {
  const target = randomInt(YEAR_2025.min, YEAR_2025.max);
  const yearStart = new Date(2025, 0, 1, 12, 0, 0, 0);
  const yearEnd = new Date(2025, 11, 31, 12, 0, 0, 0);
  const allDays = eachDayInRange(yearStart, yearEnd);

  // 5–7 active months; the rest stay empty
  const months = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const activeMonthCount = randomInt(5, 7);
  const activeMonths = new Set(
    shuffle(months).slice(0, activeMonthCount),
  );

  const eligibleDays = allDays.filter((d) => activeMonths.has(d.getMonth()));
  const perDayCounts = new Map();
  const activeDays = new Set();
  const commits = [];

  let placed = 0;
  let guard = 0;

  while (placed < target && guard < 200000) {
    guard += 1;

    // Normal days: 1–3 commits; rarely allow 4–5
    const roll = Math.random();
    let maxForPick = 3;
    if (roll > 0.94) maxForPick = 5;
    else if (roll > 0.88) maxForPick = 4;

    const day = pickDay(eligibleDays, perDayCounts, activeDays, maxForPick, 3);
    const key = dayKey(day);
    const current = perDayCounts.get(key) || 0;

    if (current >= maxForPick) continue;

    perDayCounts.set(key, current + 1);
    activeDays.add(key);

    commits.push({
      when: randomTimeOnDay(day, 9, 23),
      year: 2025,
    });
    placed += 1;
  }

  commits.sort((a, b) => a.when.getTime() - b.when.getTime());
  return commits;
}

/**
 * 15–20 commits between Jul–Dec 2024 only; very light activity.
 * @returns {{ when: Date, year: number }[]}
 */
function build2024Schedule() {
  const target = randomInt(YEAR_2024.min, YEAR_2024.max);
  const rangeStart = new Date(2024, 6, 1, 12, 0, 0, 0);
  const rangeEnd = new Date(2024, 11, 31, 12, 0, 0, 0);
  const allDays = eachDayInRange(rangeStart, rangeEnd);

  const perDayCounts = new Map();
  const activeDays = new Set();
  const commits = [];

  let placed = 0;
  let guard = 0;

  while (placed < target && guard < 100000) {
    guard += 1;

    // Almost always 1 commit per day; sometimes 2, never more
    const maxForPick = Math.random() > 0.9 ? 2 : 1;
    const day = pickDay(allDays, perDayCounts, activeDays, maxForPick, 2);
    const key = dayKey(day);
    const current = perDayCounts.get(key) || 0;

    if (current >= maxForPick) continue;

    perDayCounts.set(key, current + 1);
    activeDays.add(key);

    commits.push({
      when: randomTimeOnDay(day, 10, 22),
      year: 2024,
    });
    placed += 1;
  }

  commits.sort((a, b) => a.when.getTime() - b.when.getTime());
  return commits;
}

/**
 * Combined plan: 2024 first (chronological), then 2025.
 */
function buildHistoricalSchedule() {
  const y2024 = build2024Schedule();
  const y2025 = build2025Schedule();
  return [...y2024, ...y2025];
}

module.exports = {
  YEAR_2024,
  YEAR_2025,
  build2024Schedule,
  build2025Schedule,
  buildHistoricalSchedule,
};
