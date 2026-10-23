/**
 * Google Forms wiring.
 *
 * The booking form posts straight to the published Google Form's
 * `formResponse` endpoint — no backend, no database. The response lands in
 * the linked Google Sheet, which is the single source of truth for bookings.
 *
 * Live form : https://docs.google.com/forms/d/e/1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q/viewform
 *              "Standout Scholars - Lesson Bookings"
 *
 * Re-wiring after a form change:
 *   node scripts/extract-form-map.mjs <published form url>
 * and paste the printed values into FORM_FIELD_IDS / FORM_OPTIONS below.
 *
 * Every key is the POST key of the *question*, not of the question id —
 * Google addresses radio/dropdown questions by their sub-question id.
 * Radio and dropdown questions post the option *label* as the value, so the
 * strings in FORM_OPTIONS must match the labels in Google Forms exactly.
 */

import { site } from '../data/site';
import { formatDateLong, fromISODate } from './dates';

export const FORM_ID = '1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q';

/** POST target for the published form. */
export const FORM_RESPONSE_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

/** The link a student can open if the inline form cannot be submitted. */
export const FORM_VIEW_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/viewform`;

/** True once a real form has been wired in. */
export const FORM_CONFIGURED = FORM_ID.length > 0;

/**
 * POST key for each question, in the order the questions appear on the form.
 *
 * `time` is empty because the published form has no dedicated
 * "Preferred time slot" question yet. Until one is added, the chosen slot is
 * appended to the date field so the Sheet still shows the full request.
 */
export const FORM_FIELD_IDS = {
  lessonType: 'entry.2035250607', // Lesson type  (radio)
  name: 'entry.219048607', // Full name
  email: 'entry.2067441251', // Email address
  whatsapp: 'entry.740257594', // WhatsApp number
  subject: 'entry.1364134923', // Subject  (dropdown)
  level: 'entry.1857536288', // Education level  (dropdown)
  help: 'entry.6770215', // What would you like help with today?
  notes: 'entry.522638361', // Additional notes
  date: 'entry.1227370187', // Preferred date
  time: '', // Preferred time slot  (not on the form yet)
} as const;

/**
 * The option labels the form itself accepts. A value that is not listed is
 * replaced with the fallback, so a row can never land in the Sheet with an
 * empty dropdown cell.
 *
 * To offer more education levels, add them as options in the Google Form,
 * re-run the form-map script, and add them here — the site's own dropdown is
 * driven by `site.levels`.
 */
export const FORM_OPTIONS: Record<
  'lessonType' | 'subject' | 'educationLevel',
  readonly string[]
> = {
  lessonType: ['Free Class', 'Regular Lesson'],
  subject: ['Mathematics', 'Physics'],
  educationLevel: ['Primary School', 'Secondary School', 'A-Level', 'Other'],
};

/**
 * The site shows "Free Test Class"; the form's radio option is "Free Class".
 * Radio and dropdown values must match the form character for character.
 */
const LESSON_TYPE_MAP: Record<string, string> = {
  [site.lessonTypeFree]: 'Free Class',
  [site.lessonTypeRegular]: 'Regular Lesson',
};

export type FormFieldKey = keyof typeof FORM_FIELD_IDS;

export type BookingValues = {
  lessonType: string;
  name: string;
  email: string;
  whatsapp: string;
  subject: string;
  level: string;
  help: string;
  notes: string;
  date: string;
  time: string;
};

/** Build the urlencoded body for a form submission. */
export function buildFormBody(values: BookingValues): string {
  const params = new URLSearchParams();

  for (const key of Object.keys(FORM_FIELD_IDS) as FormFieldKey[]) {
    const entryId = FORM_FIELD_IDS[key];
    if (!entryId) continue;

    const raw = values[key];
    if (!raw) continue;

    let value = raw;

    if (key === 'lessonType') {
      value = LESSON_TYPE_MAP[value] ?? value;
    } else if (key === 'subject') {
      value = FORM_OPTIONS.subject.includes(value) ? value : FORM_OPTIONS.subject[0];
    } else if (key === 'level') {
      value = FORM_OPTIONS.educationLevel.includes(value) ? value : 'Other';
    } else if (key === 'date') {
      const parsed = fromISODate(value);
      value = parsed ? formatDateLong(parsed) : value;
      // No dedicated time question yet — keep the slot with the date.
      if (!FORM_FIELD_IDS.time && values.time) value = `${value} at ${values.time}`;
    }

    params.set(entryId, value);
  }

  return params.toString();
}

/**
 * Post the booking to Google Forms.
 *
 * `mode: 'no-cors'` is required — Google does not return CORS headers for
 * formResponse, so the browser hands back an opaque response. A resolved
 * promise therefore means the request was dispatched, not that Google
 * accepted it.
 */
export async function submitBooking(values: BookingValues): Promise<void> {
  const body = buildFormBody(values);

  if (new URLSearchParams(window.location.search).has('debug')) {
    console.info('[booking] form id  :', FORM_ID);
    console.info('[booking] endpoint :', FORM_RESPONSE_URL);
    console.info('[booking] payload  :', body);
    console.info('[booking] decoded  :', Object.fromEntries(new URLSearchParams(body)));
  }

  await fetch(FORM_RESPONSE_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body,
  });
}
