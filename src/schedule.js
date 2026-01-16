/**
 * Builds a day-by-day commit plan for the last 4 months.
 * Mixes quiet days, light days, and heavier coding days.
 */

const MIN_COMMITS = 300;
const MAX_COMMITS = 400;

/**
 * @returns {{ start: Date, end: Date }}
 */
function getDateRange() {
  const end = new Date();
  end.setHours(12, 0, 0, 0);

  const start = new Date(end);
  start.setMonth(start.getMonth() - 4);
  start.setHours(12, 0, 0, 0);

  return { start, end };
}

/**
 * List of calendar days from start through end (inclusive).
 * @param {Date} start
 * @param {Date} end
 * @returns {Date[]}
 */
function eachDay(start, end) {
  const days = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

/**
 * How many commits on this day (before global tuning).
 * @param {Date} day
 * @returns {number}
 */
function randomDailyCount(day) {
  const weekend = day.getDay() === 0 || day.getDay() === 6;
  const roll = Math.random();

  // Weekends are a bit quieter
  if (weekend && roll < 0.45) return 0;
  if (roll < 0.34) return 0;
  if (roll < 0.7) return 1 + Math.floor(Math.random() * 2);
  if (roll < 0.9) return 3 + Math.floor(Math.random() * 2);
  return 5 + Math.floor(Math.random() * 4);
}

/**
 * Random time between 9:00 and 23:00 on the given day.
 * @param {Date} day
 * @returns {Date}
 */
function randomCommitTime(day) {
  const hour = 9 + Math.floor(Math.random() * 15);
  const minute = Math.floor(Math.random() * 60);
  const second = Math.floor(Math.random() * 60);

  const when = new Date(day);
  when.setHours(hour, minute, second, 0);
  return when;
}

/**
 * @param {number} minTotal
 * @param {number} maxTotal
 * @returns {{ when: Date }[]}
 */
function buildCommitSchedule(minTotal = MIN_COMMITS, maxTotal = MAX_COMMITS) {
  const { start, end } = getDateRange();
  const days = eachDay(start, end);

  let plan = days.map((day) => ({
    day,
    count: randomDailyCount(day),
  }));

  let total = plan.reduce((sum, row) => sum + row.count, 0);
  const target =
    minTotal + Math.floor(Math.random() * (maxTotal - minTotal + 1));

  // Gently nudge totals toward the target range
  let guard = 0;
  while (total < target && guard < 50000) {
    const row = plan[Math.floor(Math.random() * plan.length)];
    if (row.count < 8) {
      row.count += 1;
      total += 1;
    }
    guard += 1;
  }

  guard = 0;
  while (total > target && guard < 50000) {
    const row = plan[Math.floor(Math.random() * plan.length)];
    if (row.count > 0) {
      row.count -= 1;
      total -= 1;
    }
    guard += 1;
  }

  const commits = [];

  for (const row of plan) {
    for (let i = 0; i < row.count; i += 1) {
      commits.push({ when: randomCommitTime(row.day) });
    }
  }

  commits.sort((a, b) => a.when.getTime() - b.when.getTime());
  return commits;
}

module.exports = {
  MIN_COMMITS,
  MAX_COMMITS,
  getDateRange,
  buildCommitSchedule,
};
