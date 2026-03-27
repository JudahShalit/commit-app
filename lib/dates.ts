/** Local calendar date as YYYY-MM-DD (for daily check-in boundaries). */
export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

export function daysRemaining(endDateKey: string, todayKey = getLocalDateKey()): number {
  const end = new Date(endDateKey + 'T12:00:00');
  const today = new Date(todayKey + 'T12:00:00');
  const ms = end.getTime() - today.getTime();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}
