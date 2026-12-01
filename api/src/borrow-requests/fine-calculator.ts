const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    !Number.isFinite(dueDate.getTime()) ||
    !Number.isFinite(returnDate.getTime()) ||
    !Number.isFinite(ratePerDay) ||
    ratePerDay < 0
  ) {
    throw new RangeError('Dates must be valid and the daily fine rate cannot be negative.');
  }

  const lateMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (lateMilliseconds <= 0) return 0;

  const lateDays = Math.ceil(lateMilliseconds / MILLISECONDS_PER_DAY);
  return Math.round(lateDays * ratePerDay * 100) / 100;
}
