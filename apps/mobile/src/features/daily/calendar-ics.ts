import type { SlotBlock } from '@ionie/decisions';
import { Platform } from 'react-native';

/**
 * Generates a universal RFC 5545 .ics calendar file for the recommended focus slot.
 * 100% client-side: sends zero data to Google, Apple or Microsoft servers (safe during pilot).
 * Works natively in Apple Calendar, Google Calendar, Outlook, and Samsung Calendar.
 */
export function buildSlotIcs({
  localDate,
  block,
  summary = 'Focus time (ionie)',
}: {
  localDate: string;
  block: SlotBlock;
  summary?: string;
}): string {
  const compactDate = localDate.replace(/-/g, '');
  const [startRaw, endRaw] = block.split('-');
  const startTime = `${startRaw.replace(':', '')}00`;
  const endTime = `${endRaw.replace(':', '')}00`;
  const uid = `ionie-${compactDate}-${startTime}@ionie.io`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const safeSummary = summary.replace(/[\r\n,;]/g, ' ').trim() || 'Focus time (ionie)';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ionie//Focus Slot//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${compactDate}T${startTime}`,
    `DTEND:${compactDate}T${endTime}`,
    `SUMMARY:${safeSummary}`,
    'DESCRIPTION:Your recommended focus block from ionie.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Triggers a local .ics download on web (opens Apple/Google/Outlook calendar directly). */
export function downloadSlotIcs(params: { localDate: string; block: SlotBlock; summary?: string }): boolean {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || typeof Blob === 'undefined') {
    return false;
  }
  const ics = buildSlotIcs(params);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ionie-focus-${params.localDate}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
