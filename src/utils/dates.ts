import {
  parseISO,
  isWithinInterval,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  differenceInDays,
  addDays,
  subDays,
  format,
  isToday,
  isTomorrow,
  isPast,
} from 'date-fns';

/**
 * Check if a date falls within the next 7 days (inclusive of today)
 */
export function isWithinNext7Days(dateStr: string): boolean {
  const date = parseISO(dateStr);
  const today = startOfDay(new Date());
  const endDate = endOfDay(addDays(today, 6));
  return isWithinInterval(date, { start: today, end: endDate });
}

/**
 * Check if a date falls within the current month
 */
export function isWithinThisMonth(dateStr: string): boolean {
  const date = parseISO(dateStr);
  const now = new Date();
  return isWithinInterval(date, { start: startOfMonth(now), end: endOfMonth(now) });
}

/**
 * Get days until a date (negative if past)
 */
export function daysUntil(dateStr: string): number {
  const date = startOfDay(parseISO(dateStr));
  const today = startOfDay(new Date());
  return differenceInDays(date, today);
}

/**
 * Check if a date is overdue (past and not today)
 */
export function isOverdue(dateStr: string): boolean {
  const date = parseISO(dateStr);
  return isPast(date) && !isToday(date);
}

/**
 * Format date for display
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d, yyyy');
}

/**
 * Format date for display with relative context
 */
export function formatRelativeDate(dateStr: string): string {
  const date = parseISO(dateStr);
  const days = daysUntil(dateStr);

  if (days < 0) return `${Math.abs(days)} days ago`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days <= 7) return `In ${days} days`;
  return format(date, 'MMM d');
}

/**
 * Get current timezone
 */
export function getCurrentTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Get reminder date for a given offset from target date
 */
export function getReminderDate(targetDateStr: string, offsetDays: number): Date {
  const targetDate = parseISO(targetDateStr);
  return subDays(targetDate, offsetDays);
}

/**
 * Check if reminder should fire today
 */
export function shouldRemindToday(targetDateStr: string, offsetDays: number): boolean {
  const reminderDate = getReminderDate(targetDateStr, offsetDays);
  return isToday(reminderDate);
}

/**
 * Get ISO date string for today
 */
export function getTodayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Get ISO datetime string for now
 */
export function getNowISO(): string {
  return new Date().toISOString();
}
