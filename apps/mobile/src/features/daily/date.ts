import { windowForHour, type TimeWindow } from '@ionie/decisions';

/** Formats a Date as YYYY-MM-DD in the device's local timezone so UTC midnight never shifts Croatian dates. */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type WindowCheckNotice = 'outside_window' | 'second_in_window' | null;

/**
 * Checks whether a check-in logged at `localHour` falls outside the 08:00–12:59 / 13:00–19:59
 * windows or is an extra check-in in a window that already has an entry today (E3).
 */
export function detectWindowNotice(
  localHour: number,
  morningDone: boolean,
  afternoonDone: boolean,
): { window: TimeWindow | null; notice: WindowCheckNotice } {
  const win = windowForHour(localHour);
  if (win === null) return { window: null, notice: 'outside_window' };
  if ((win === 'morning' && morningDone) || (win === 'afternoon' && afternoonDone)) {
    return { window: win, notice: 'second_in_window' };
  }
  return { window: win, notice: null };
}

/** Formats a slot block like "09:00-12:00" as "09:00 – 12:00" for display. */
export function formatBlockDisplay(block: '09:00-12:00' | '14:00-17:00'): string {
  return block.replace('-', ' – ');
}
