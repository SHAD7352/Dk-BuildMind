import type { WorkCalendarDto } from "@/lib/api/contracts";

function parseUtcDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns the effective capacity factor for a single date (`0` = weekend/holiday,
 * `0.75` = Ramadan reduced hours, `0.8` = summer midday outdoor ban, `1` = normal).
 */
export function getDayCapacityFactor(isoDate: string, calendar: WorkCalendarDto): number {
  const d = parseUtcDate(isoDate);
  if (calendar.weekendDays.includes(d.getUTCDay())) {
    return 0;
  }

  let factor = 1;
  for (const exc of calendar.exceptions) {
    if (isoDate >= exc.startDate && isoDate <= exc.endDate) {
      if (exc.capacityFactor === 0) return 0;
      factor = Math.min(factor, exc.capacityFactor);
    }
  }
  return factor;
}

/**
 * Advances a start date by `workingDays` effective capacity days on `calendar`.
 * Zero-duration milestones return the start date itself (snapped to next working day if needed).
 */
export function addWorkingDays(
  startIso: string,
  workingDays: number,
  calendar: WorkCalendarDto,
): string {
  const cursor = parseUtcDate(startIso);
  let guard = 0;

  while (getDayCapacityFactor(toIsoDate(cursor), calendar) === 0 && guard < 400) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }

  if (workingDays <= 0) {
    return toIsoDate(cursor);
  }

  let remaining = workingDays;
  while (remaining > 1e-6 && guard < 5000) {
    const cap = getDayCapacityFactor(toIsoDate(cursor), calendar);
    if (cap > 0) {
      remaining -= cap;
    }
    if (remaining > 1e-6) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    guard += 1;
  }

  return toIsoDate(cursor);
}

/**
 * Shifts a date by signed working days (supports negative lag and backward pass).
 */
export function shiftWorkingDays(
  isoDate: string,
  deltaDays: number,
  calendar: WorkCalendarDto,
): string {
  if (deltaDays === 0) return isoDate.slice(0, 10);
  const step = deltaDays > 0 ? 1 : -1;
  let remaining = Math.abs(deltaDays);
  const cursor = parseUtcDate(isoDate);
  let guard = 0;

  while (remaining > 1e-6 && guard < 5000) {
    cursor.setUTCDate(cursor.getUTCDate() + step);
    const cap = getDayCapacityFactor(toIsoDate(cursor), calendar);
    if (cap > 0) {
      remaining -= cap;
    }
    guard += 1;
  }

  return toIsoDate(cursor);
}

/**
 * Computes effective working days elapsed between two ISO dates on `calendar`.
 */
export function workingDaysBetween(
  startIso: string,
  endIso: string,
  calendar: WorkCalendarDto,
): number {
  const start = parseUtcDate(startIso);
  const end = parseUtcDate(endIso);
  if (end <= start) return 0;

  let total = 0;
  const cursor = new Date(start);
  let guard = 0;
  while (cursor < end && guard < 5000) {
    total += getDayCapacityFactor(toIsoDate(cursor), calendar);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  return Math.round(total * 100) / 100;
}
