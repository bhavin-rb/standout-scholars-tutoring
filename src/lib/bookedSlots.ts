/**
 * Reads the "Booked Slots" list — a CSV with nothing but a date and a time per
 * row — and turns it into a fast lookup for the slot picker.
 *
 * The list is published from the booking Sheet (see BOOKING.md). It must never
 * contain personal data: only the date and the time column are read, and
 * nothing else in the row is retained.
 *
 * Everything here is tolerant on purpose. The tutor may publish the Sheet as
 * ISO dates, day-first dates, or the form's own "Sunday, 25 October 2026 at
 * 10:00 AM" cell, and a malformed row is skipped rather than breaking the page.
 */

export type BookedSlotIndex = {
  /** True when this exact date + start hour has already been requested. */
  has(date: string, hour: number): boolean;
  /** How many distinct slots the list contained. */
  readonly size: number;
};

export const NO_BOOKED_SLOTS: BookedSlotIndex = Object.freeze({
  has: () => false,
  size: 0,
});

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

/** Split one CSV line, honouring double-quoted fields such as `"a, b"`. */
function splitLine(line: string): string[] {
  const fields: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (quoted) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }

  fields.push(field);
  return fields;
}

export function parseCsv(text: string): string[][] {
  return text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .map(splitLine);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Normalise a date cell to `yyyy-mm-dd`.
 *
 * Accepts `2026-10-25`, `25/10/2026` (day-first, as used in Tanzania), and
 * `25 October 2026` / `Sunday, 25 October 2026`, with an optional trailing
 * ` at 3:00 PM` when the Sheet keeps date and time in one cell.
 */
export function parseBookedDate(value: string): string | null {
  const withoutWeekday = value.trim().replace(/^[A-Za-z]+,\s*/, '');
  const datePart = withoutWeekday.split(/\s+at\s+/i)[0]?.trim() ?? '';
  if (!datePart) return null;

  let year: number;
  let month: number;
  let day: number;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(datePart);
  const numeric = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(datePart);
  const named = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(datePart);

  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else if (numeric) {
    day = Number(numeric[1]);
    month = Number(numeric[2]);
    year = Number(numeric[3]);
  } else if (named) {
    day = Number(named[1]);
    month = (MONTHS[named[2].toLowerCase()] ?? -1) + 1;
    year = Number(named[3]);
  } else {
    return null;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year}-${pad(month)}-${pad(day)}`;
}

/**
 * Normalise a time cell to a start hour (0–23).
 * Accepts `10:00 AM`, `10:00`, `10:00:00` and `7 PM`.
 */
export function parseBookedHour(value: string): number | null {
  const match = /^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*(am|pm)?$/i.exec(value.trim());
  if (!match) return null;

  let hour = Number(match[1]);
  const meridiem = match[4]?.toLowerCase();

  if (meridiem === 'pm' && hour !== 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;

  return hour >= 0 && hour <= 23 ? hour : null;
}

/** Turn the published CSV into a lookup keyed by `date|hour`. */
export function parseBookedSlots(csv: string): BookedSlotIndex {
  const rows = parseCsv(csv);
  if (rows.length === 0) return NO_BOOKED_SLOTS;

  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const dateHeader = header.indexOf('date');
  const timeHeader = header.indexOf('time');
  const hasHeader = dateHeader !== -1 || timeHeader !== -1;

  const dateColumn = dateHeader === -1 ? 0 : dateHeader;
  const timeColumn = timeHeader === -1 ? 1 : timeHeader;

  const slots = new Set<string>();

  for (const row of rows.slice(hasHeader ? 1 : 0)) {
    const dateCell = (row[dateColumn] ?? '').trim();
    const timeCell = (row[timeColumn] ?? '').trim();

    // The Sheet may keep the date and time in a single cell.
    const time = timeCell || (/\sat\s/i.test(dateCell) ? dateCell.split(/\s+at\s+/i)[1] : '');
    const date = parseBookedDate(dateCell);
    const hour = parseBookedHour(time ?? '');

    if (date && hour !== null) slots.add(`${date}|${hour}`);
  }

  return {
    size: slots.size,
    has(date, hour) {
      return slots.has(`${date}|${hour}`);
    },
  };
}

const CACHE_TTL_MS = 60_000;
const FETCH_TIMEOUT_MS = 8_000;

const cache = new Map<string, { at: number; value: Promise<BookedSlotIndex> }>();

/**
 * Load the booked-slot list, with a short in-memory cache so navigating away
 * from the form and back does not refetch. Never throws for the caller to
 * handle — a missing or unreachable list means "nothing is booked", which is
 * the safe default.
 */
export async function loadBookedSlots(url: string): Promise<BookedSlotIndex> {
  if (!url) return NO_BOOKED_SLOTS;

  const cached = cache.get(url);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;

  const value = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseBookedSlots(await response.text());
    } finally {
      clearTimeout(timer);
    }
  })();

  cache.set(url, { at: Date.now(), value });
  value.catch(() => cache.delete(url));

  return value;
}
