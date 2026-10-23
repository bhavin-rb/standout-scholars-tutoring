/**
 * Build a downloadable .ics calendar file for a requested lesson, so the
 * student can drop the slot straight into their own calendar.
 *
 * Times are in Africa/Dar_es_Salaam (UTC+3, no DST), so the UTC offset is a
 * fixed -03:00.
 */

import { SESSION_MINUTES } from '../data/schedule';
import { site } from '../data/site';
import { slotStart } from './dates';

function stamp(date: Date): string {
  return `${date.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
}

export function buildIcs({
  date,
  hour,
  title,
  description,
}: {
  date: Date;
  hour: number;
  title: string;
  description: string;
}): string {
  const start = slotStart(date, hour);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60 * 1000);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Standout Scholars//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${start.getTime()}@standoutscholars`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title.replace(/\n/g, ' ')}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    `LOCATION:${site.brand} (online, Google Meet)`,
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Standout Scholars lesson in 1 hour',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** Trigger a browser download of the .ics file. */
export function downloadIcs(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
