export function toDateString(date) {
  return date.toISOString().split("T")[0];
}

export function calculateStreak(completionDates) {
  if (completionDates.length === 0) return 0;

  const sorted = [...completionDates].sort().reverse();
  const today = toDateString(new Date());
  const yesterday = toDateString(new Date(Date.now() - 24 * 60 * 60 * 1000));

  // streak is alive only if the last completion is today or yesterday
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i]);
    const next = new Date(sorted[i + 1]);
    const diffDays = (current - next) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) streak++;
    else break;
  }
  return streak;
}

export function calculateRate(completionDates) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recent = completionDates.filter((d) => new Date(d) >= thirtyDaysAgo);
  return Math.round((recent.length / 30) * 100);
}