/**
 * Single source of truth for everything that changes per deployment.
 * See PLAN.md section 11.1.
 */

export const site = {
  brand: 'Standout Scholars',
  tagline: 'Learn Boldly. Live to Inspire.',
  description:
    'Personalised one-to-one Mathematics and Physics lessons online. Live on Google Meet with an interactive whiteboard.',
  tutorName: 'Bhavin',

  whatsappDisplay: '+255 769 065 649',
  whatsappE164: '+255769065649',
  email: 'standoutscholars@gmail.com',

  timezone: 'Africa/Dar_es_Salaam',
  timezoneLabel: 'East Africa Time (GMT+3)',

  priceTsh: 25_000,
  priceLabel: 'TSh 25,000',
  sessionMinutes: 60,
  testClassMinutes: 60,

  bookingHorizonDays: 30,
  minLeadHours: 0,

  lessonTypeFree: 'Free Test Class',
  lessonTypeRegular: 'Regular Lesson',

  subjects: ['Mathematics', 'Physics'],

  /**
   * Education levels offered on the site. These must stay in step with the
   * "Education level" dropdown on the Google Form — a value the form does
   * not accept is filed under "Other" in the Sheet.
   * See `FORM_OPTIONS.educationLevel` in src/lib/googleForm.ts.
   */
  levels: ['Primary School', 'Secondary School', 'A-Level', 'Other'],

  /** The published Google Form — the Sheet behind it is the booking record. */
  formUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q/viewform',

  /**
   * Where the "already requested" slots come from: a CSV with two columns,
   * Date and Time, and **nothing else** — no names, emails or numbers.
   * See BOOKING.md for how to publish it from the Sheet.
   *
   * Defaults to a bundled, empty CSV so the site works with no setup at all.
   * Once the "Booked Slots" tab is published, replace this with its CSV URL
   * (File → Share → Publish to web → Comma-separated values).
   */
  bookedSlotsCsvUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vQzpJIXaDlPhvUj18Fw_NG-ZKJeUSlDESTciI5yNBmNZ38iLozOM7VZVuPiHvthE3z1-FkGDuhMAswH/pub?gid=1727115721&single=true&output=csv',

  /** Shown with the slot picker, so the "request" model is never a surprise. */
  slotPolicyNote:
    'Slots are first-request-wins. I confirm every request within a few hours and send your Google Meet link — if your time was just taken, I will come back with the nearest alternative.',
} as const;

/**
 * The tutor, for the About section and the JSON-LD structured data.
 * Kept here so the page and the machine-readable markup cannot drift apart.
 */
export const tutor = {
  name: 'Bhavin',
  role: 'Mathematics & Physics tutor',
  /** Optional portrait. When empty the crest is shown on a teal disc instead. */
  photo: '',
  bio: [
    'I teach one-to-one Mathematics and Physics online, and every lesson is built around the same method: we work the problem out together on a shared whiteboard, one deliberate step at a time, at a pace that keeps you ahead of the examiner rather than racing them.',
    'You are not watching a recording. You are working — I ask, you answer, we correct, and you write it. That is why the same idea that was confusing yesterday often lands in the first ten minutes today.',
  ],
  /** The three credibility bullets. */
  points: [
    'Mathematics & Physics only — nothing else',
    'Primary school through Secondary',
    'Every lesson ends with a written recap you keep',
  ],
} as const;

export const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(message)}`;

export const mailtoLink = (subject: string, body: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
