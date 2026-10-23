/**
 * Date helpers for the booking window.
 * All dates are handled as plain local-date values in the tutor's timezone
 * (Africa/Dar_es_Salaam, GMT+3). See PLAN.md section 7.
 */

import { site } from '../data/site';

/** ISO date string (yyyy-mm-dd) for a Date, in local time. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse a yyyy-mm-dd string into a local Date at midnight. */
export function fromISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Earliest bookable date: tomorrow. */
export function minBookDate(now: Date = new Date()): Date {
  const day = startOfDay(now);
  day.setDate(day.getDate() + 1);
  return day;
}

/** Latest bookable date: today + bookingHorizonDays. */
export function maxBookDate(now: Date = new Date()): Date {
  const day = startOfDay(now);
  day.setDate(day.getDate() + site.bookingHorizonDays);
  return day;
}

/** "Saturday, 18 October 2026" */
export function formatDateLong(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** "18 Oct 2026" */
export function formatDateShort(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** "Sat 18 Oct" */
export function formatDateCompact(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** The start instant of a slot on a date, as a UTC Date. */
export function slotStart(date: Date, hour: number): Date {
  // Africa/Dar_es_Salaam is a fixed UTC+3 offset with no DST.
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hour - 3, 0, 0));
}

/** Parse a slot label such as "7:00 PM" into a 24-hour start hour. */
export function parseSlotHour(label: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim());
  if (!match) return 0;
  let hour = Number(match[1]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === 'PM' && hour !== 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  return hour;
}

/** True when the given date is inside the bookable window. */
export function isBookableDate(date: Date, now: Date = new Date()): boolean {
  const value = toISODate(date);
  return value >= toISODate(minBookDate(now)) && value <= toISODate(maxBookDate(now));
}

/**
 * True when a slot still respects the lead time — the session must start at
 * least `minLeadHours` from now, so a slot can disappear from tomorrow's list
 * once the evening gets late.
 */
export function isSlotAvailable(date: Date, hour: number, now: Date = new Date()): boolean {
  const start = slotStart(date, hour);
  return start.getTime() >= now.getTime() + site.minLeadHours * 60 * 60 * 1000;
}
