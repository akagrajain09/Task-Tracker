


export const DAY = 24 * 60 * 60 * 1000;



export function startOfToday(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}


export function startOfWeek(date = new Date()) {
  const day = startOfToday(date);
  const daysSinceMonday = (day.getUTCDay() + 6) % 7;
  return new Date(day.getTime() - daysSinceMonday * DAY);
}


export function overdueFilter(now = new Date()) {
  return { dueDate: { $lt: startOfToday(now) }, status: { $ne: 'done' } };
}
