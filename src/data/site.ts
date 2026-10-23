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
  email: 'bhavin1234@gmail.com',

  timezone: 'Africa/Dar_es_Salaam',
  timezoneLabel: 'East Africa Time (GMT+3)',

  priceTsh: 25_000,
  priceLabel: 'TSh 25,000',
  sessionMinutes: 60,
  testClassMinutes: 60,

  bookingHorizonDays: 30,
  minLeadHours: 24,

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
  formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q/viewform',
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
    'Primary school through university',
    'Every lesson ends with a written recap you keep',
  ],
} as const;

export const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(message)}`;

export const mailtoLink = (subject: string, body: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
