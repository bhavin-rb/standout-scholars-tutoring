# Standout Scholars — Handover Guide

Everything a tutor (or the next developer) needs to run this site day to day.

---

## 1. What this is

A one-page marketing site for one-to-one **Mathematics** and **Physics** tutoring, with a
booking form that writes straight into a **Google Sheet**. There is no database, no
server and no login — the site is a static Vercel deployment and the Google Form is the
"backend".

| Piece | Where it lives |
|---|---|
| The site | This repo → deployed to Vercel |
| Bookings land in | A Google Sheet linked to the published Google Form |
| Lesson delivery | Google Meet (link sent manually by the tutor) |
| Whiteboard | Excalidraw (shared during the call) |

---

## 2. Day-to-day: what happens after a student books

1. A student fills in the form on the site and submits.
2. A new row appears at the top of the **Bookings** sheet, with their name, contact
   details, subject, level, what they need help with, and their preferred date + time.
3. **The tutor** opens the sheet, checks the row against the schedule, and replies.
4. The tutor sends a **Google Meet link** on WhatsApp or by email, and confirms the slot.

The site never confirms a slot on its own — the sheet plus the tutor is the single
source of truth.

### Responding to a booking — suggested template

> Hi {Name}, thanks for booking. Your {Subject} session on {Date} at {Time} is confirmed.
> Here is your Google Meet link: {link}. We'll use Excalidraw for the whiteboard.
> See you then.

---

## 3. Managing the schedule

The availability shown on the site (and offered in the booking form) is defined in one
place: `src/data/schedule.ts` → `schedule`.

```ts
const WEEKDAY_AFTERNOON = [14, 15, 16];
const WEEKDAY_EVENING = [19, 20, 21, 22];

export const schedule: readonly DaySchedule[] = [
  { day: 0, label: 'Sunday', shortLabel: 'Sun', slots: [...[10, 11, 12].map(slot), ...[18, 19, 20, 21, 22].map(slot)] },
  { day: 1, label: 'Monday', shortLabel: 'Mon', slots: WEEKDAY_EVENING.map(slot) },
  ...
];
```

Times are **start times in 24-hour East Africa Time (GMT+3)**; every session runs for
60 minutes. To change the hours on the site: edit `schedule`, run `npm run build`, and
redeploy. To change how far ahead students may book, edit `site.bookingHorizonDays`
in `src/data/site.ts`. The earliest bookable day is **today** (`minBookDate()`),
and past slots are hidden automatically; already-requested slots are greyed out
from the published **Booked Slots** CSV (`site.bookedSlotsCsvUrl`).

> The **published Google Form does not ask for a time slot** — the site appends the
> chosen time to the "Preferred date" answer, e.g.
> `Saturday, 18 October 2026 at 7:00 PM`. If you would rather have a separate column
> in the sheet, add a short-answer question named "Preferred time slot" to the form,
> then run `npm run formmap -- <form url>` and paste the new `entry.<id>` into
> `FORM_FIELD_IDS.time` in `src/lib/googleForm.ts`.

---

## 4. The booking form (Google Form + Sheet)

- **Form:** "Standout Scholars - Lesson Bookings"
- **Entry map** is pinned in `src/lib/googleForm.ts` → `FORM_FIELD_IDS`.
- **To re-map** (e.g. after you edit the form), run:

  ```bash
  npm run formmap -- https://docs.google.com/forms/d/e/<FORM_ID>/viewform
  ```

  It prints a semantic map you can paste straight into `FORM_FIELD_IDS`.

### Field mapping

| Sheet column | Site field | Google Form entry id |
|---|---|---|
| Lesson type | Free test class / Regular lesson | `entry.2035250607` |
| Full name | Your name | `entry.219048607` |
| Email | Email address | `entry.2067441251` |
| WhatsApp | WhatsApp number | `entry.740257594` |
| Subject | Mathematics / Physics | `entry.1364134923` |
| Education level | Primary → Secondary → A-Level → Other | `entry.1857536288` |
| Help needed | Topic / question / assignment | `entry.6770215` |
| Notes | Anything else | `entry.522638361` |
| Preferred date | Date **and** time slot | `entry.1227370187` |

Two deliberate differences between the site and the published form:

1. The site calls it **"Free Test Class"**; the form option is **"Free Class"**. The
   site maps between them automatically.
2. The published form's "Education level" dropdown has only four options — Primary
   School, Secondary School, A-Level, Other — so the site offers exactly the same four.
   College and University students should pick **Other** and say so in the notes field.
   If you want them as their own options, add them to the form's dropdown and then add
   the same strings to `site.levels` in `src/data/site.ts`.

---

## 5. Housekeeping to do once

- [ ] **Delete the two test rows** in the booking sheet: `TEST - integration check` and
      `TEST - integration check 2`. They were written by the live end-to-end test.
- [ ] Consider adding a **"Preferred time slot"** question to the form (see §3).
- [ ] Add the deployment URL to the form's confirmation message and to the sheet's
      notification rule if you want an email per booking.
- [ ] Set up a repeating calendar block for the weekly teaching slots.

---

## 6. Updating the site

```bash
npm install
npm run dev        # http://localhost:5173
```

`src/data/site.ts` holds **most** content-related settings: brand, contacts, rate,
subjects, levels, lesson lengths and the booking window. The longer copy lives beside
it in `src/data/`.

### Content checklist

| To change… | Edit |
|---|---|
| Phone number / email | `site.whatsappDisplay`, `site.whatsappE164`, `site.email` |
| Lesson rate | `site.priceTsh` / `site.priceLabel` |
| Lesson lengths | `site.sessionMinutes`, `site.testClassMinutes` |
| How far ahead students can book | `site.bookingHorizonDays`, `site.minLeadHours` |
| Subjects | `site.subjects` (details in `src/data/subjects.ts`) |
| Education levels | `site.levels` |
| Availability | `src/data/schedule.ts` → `schedule` |
| FAQ | `src/data/faq.ts` → `faqs` |
| Tutor bio and credentials | `src/data/site.ts` → `tutor` |
| Lesson type labels | `site.lessonTypeFree`, `site.lessonTypeRegular` |
| The Google Form URL | `site.formUrl` |

### Checks to run before publishing

```bash
npm run check      # lint + typecheck + build
npm run preview    # in one terminal
npm run smoke      # in another — 57 end-to-end browser checks
npm run audit      # WCAG AA / accessibility audit of / and /book
npm run contrast   # print the palette's contrast ratios
```

`npm run smoke` intercepts the form POST, so **it never writes to the live sheet**.

---

## 7. Brand assets

All brand images are generated from `images/ss_logo.png` by `scripts/extract-assets.py`:

```bash
npm run assets
```

The script renders each asset at the size the UI actually uses and quantises it, so
the published `public/brand/` folder stays small (~119 KB). Output:

| File | Size | Used for |
|---|---|---|
| `logo-white.png` | 760×350 | Hero and footer lockup |
| `crest-white.png` | 448×573 | Crest on the dark hero / CTA band |
| `crest-teal.png` | 448×573 | Navbar and booking-page crest |
| `og-image.jpg` | 1200×630 | Social share card |
| `favicon.png` | 64×64 | Browser tab |
| `apple-touch-icon.png` | 180×180 | iOS home screen |

The **teal-on-light** versions (`logo-teal.png`, `wordmark-white.png`) are written to
`brand-reference/` and are deliberately **not** published.

---

## 8. Deployment

Vercel, zero configuration:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`
- `vercel.json` already handles the SPA rewrite (`/book` → `index.html`) and sets
  immutable caching for `/brand/*` and `/assets/*`.

The production origin is injected at build time from `VERCEL_PROJECT_PRODUCTION_URL`
or `VERCEL_URL`, and is used for the canonical URL, the Open Graph image URL,
`robots.txt` and `sitemap.xml`. If you later attach a custom domain, nothing in the
code needs to change.

### First deploy

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

---

## 9. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| The form shows an error page | The form was edited and entry ids changed | Re-run `npm run formmap` and update `FORM_FIELD_IDS` |
| Bookings not arriving in the sheet | The form's linked sheet was unlinked, or the response destination changed | Re-link the sheet in the form's Responses tab |
| "Response has been recorded" but no row | The row was filtered out by the sheet view | Clear filters; check the row's position |
| The site's times don't match what you want | Times live in `src/data/schedule.ts` | Edit `schedule`, rebuild, redeploy |
| Double-booking / taken slots | Published CSV `site.bookedSlotsCsvUrl` | Publish only the `Booked Slots` tab (Date, Time) — see `BOOKING.md` |
| A student picked "College" but the sheet says "Other" | The published form's dropdown has no College option | Use Other + the notes field, or add the option to the form |
| The share preview shows no image | `og:image` needs an absolute URL | Confirm the deploy env vars are set, then rebuild |
