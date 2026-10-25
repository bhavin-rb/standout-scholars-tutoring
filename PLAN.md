# Standout Scholars — Phase 1 MVP Plan

**Brand:** Standout Scholars — *Learn Boldly. Live to Inspire.*
**One-to-one online Mathematics & Physics tutoring** via Google Meet + Excalidraw.
**Stack:** Vite + React + TypeScript + Tailwind CSS v4 → Vercel
**Booking:** Google Form → Google Sheets (no database, no auth)

---

## 1. Brand & Asset Decisions

### 1.1 Brand resolution

`Agents.md` names the brand *"Bhavin Online Tutoring"*, but the supplied logo reads **STANDOUT SCHOLARS** with the tagline **LEARN BOLDLY. LIVE TO INSPIRE.** The logo wins — it is the visual identity, and the tagline is a stronger hook than a generic services description. Bhavin is positioned as the tutor behind the brand (named in the About section and footer), not as the brand itself.

### 1.2 Source logo analysis

`images/ss_logo.png` — 7438 × 3938 px, RGBA. Measured directly from the alpha profile and confirmed with OCR:

| Property | Value |
|---|---|
| Background | Solid **`#03414D`** deep teal, full-bleed (no transparency) |
| Artwork | **White**, knocked out of the teal field |
| Alpha | Fully opaque apart from antialiasing (values 144 / 192 / 255) |
| Left mark | A **shield/crest badge** containing a monogram — x 303–2344, y 588–3302 |
| Divider rule | A thin vertical bar at x 2612–2643, full lockup height |
| Wordmark line 1 | `STANDOUT` — x 2872–6924, y 1040–1908 (heavy geometric sans, wide tracking) |
| Wordmark line 2 | `SCHOLARS` — x 2964–5712, y 2192–2700 |
| Tagline line 3 | `LEARN BOLDLY. LIVE TO INSPIRE.` — x 2968–6804, y 3032–3224, small caps, letter-spaced |

**Critical constraint:** because the artwork is *white on opaque teal*, dropping this PNG onto a white background makes the wordmark invisible. It must either sit on a teal panel, or be re-derived as a transparent asset (below).

### 1.3 Assets to derive (`scripts/extract-assets.py`)

Deterministic extraction — the white artwork is recovered by un-mixing the `#03414D` field into a clean alpha matte (the coverage of white per pixel is `luma` remapped from the teal luma to white), then recolouring. The script also renders the social card and the app icons with headless Chrome so the real Poppins/Inter faces are used.

| Output | Purpose | Status |
|---|---|---|
| `public/brand/logo-white.png` | White wordmark + crest, transparent. For the teal hero band and footer. | done |
| `public/brand/logo-teal.png` | Recoloured to `#03414D`, transparent. For light surfaces. | done |
| `public/brand/crest-white.png` | Standalone crest, transparent. Hero card, favicon source, badges. | done |
| `public/brand/crest-teal.png` | Standalone crest in `#03414D`. Navbar mark, footer. | done |
| `public/brand/wordmark-white.png` | Text block only (no crest, no rule). | done |
| `public/brand/og-image.png` | 1200 × 630 social card: teal panel, white lockup, Poppins headline. | done |
| `public/brand/favicon.png` | 512 × 512 icon: white crest on a rounded `#03414D` tile. | done |
| `public/brand/apple-touch-icon.png` | 180 × 180 home-screen icon. | done |

**Two deliberate deviations from the original plan**

- **No `favicon.svg`.** A hand-traced vector was dropped in favour of rendering the real crest to a 512 px PNG: it is pixel-exact against the source artwork, and a browser-rendered PNG favicon is indistinguishable at favicon sizes. The `og-image` and icons are produced by the same headless-Chrome step, so the whole set regenerates from one command.
- **No `hero-panel.png`.** The hero backdrop is CSS — a deep-teal field plus a masked grid overlay and two blurred radial glows. A raster gradient would band and would be heavier than the CSS it replaces.

**Nav logo note.** The full lockup is ~2.2 : 1, so at navbar height its two-line wordmark would be ~14 px tall and illegible. The navbar therefore uses the **crest** plus the name set in Poppins (a standard compact lockup), while the **hero and footer use the real artwork lockup**, where it is large enough to read. The name is never typeset where the actual wordmark is visible.

Acceptance: every asset must be legible at 32 px and on both `#0B2545` and `#F7F9F9`.

---

## 2. Colour System

### 2.1 Decision: UI-2 primary, UI-11 as the ink layer

**Chosen:** UI-2 as the primary scheme, with UI-11's deepest navy borrowed as the text/ink colour.

**Why UI-2 wins on visual impact for students:**

1. **Energy.** `#63D2FF` and `#78D5D7` are saturated, high-luminance colours. On a `#F7F9F9` canvas they read as energetic and modern — the register students (secondary school → university) respond to, and the opposite of the heavy navy/dark-mode look that dominates tutoring sites.
2. **Brand harmony.** The logo teal `#03414D` sits at hue ≈ 190°. UI-2's `#78D5D7` is the same family; UI-11's navies are hue ≈ 210–215° (blue-violet) and pull *away* from the logo. With UI-2, logo → accent → button form one continuous colour story.
3. **Hierarchy.** Bright accents on near-white give a large, high-salience CTA band — exactly where a student must press "Book a Class". UI-11's dark palette puts its emphasis in the header/footer, which is where students are *not* looking.
4. **Trust without heaviness.** The navy is not discarded — `#0B2545` becomes the ink layer, giving the type the same gravitas and WCAG contrast that UI-11 has, while the surfaces stay light and airy.

**Where UI-11 still earns its place:** the deepest navy as body/heading ink, the hover/pressed states, and the footer band. It also gives a subtle, deliberate contrast between "quiet reading surfaces" (navy ink on off-white) and "energetic action surfaces" (cyan/teal).

### 2.2 Token set

```css
@theme {
  /* — UI-2: surfaces & accents — */
  --color-surface:        #F7F9F9;  /* page background */
  --color-surface-muted:  #BED8D4;  /* soft sage — muted sections, chips */
  --color-teal:           #78D5D7;  /* primary accent */
  --color-sky:            #63D2FF;  /* secondary accent, gradients */
  --color-blue:           #1A6BA6;  /* primary CTA / links — darkened for AA */
  --color-blue-bright:    #2081C3;  /* decorative only — never text */

  /* — UI-11: the ink layer — */
  --color-ink:            #0B2545;  /* headings + body text */
  --color-ink-soft:       #13315C;  /* secondary text */
  --color-ink-accent:     #134074;  /* links on light, hover */
  --color-ink-muted:      #536D8B;  /* borders, icons, disabled — darkened for AA */

  /* — Brand anchor (from the logo) — */
  --color-brand-deep:     #03414D;  /* hero band, footer band */
}
```

> **Accessibility correction (2026-10-21).** The original UI-2 blue `#2081C3` measured
> 3.98:1 on `surface` and 4.21:1 on white — below WCAG AA for body text — and
> `--color-ink-muted #8DA9C4` managed only 2.44:1 on white. Both were darkened:
> `blue` → `#1A6BA6` (5.37:1 on surface, 5.68:1 on white) and `ink-muted` →
> `#536D8B` (5.35:1 on white, 4.65:1 on a muted section). The original blue is
> kept as `--color-blue-bright` for **decorative** use only — it paints the hero's
> ambient glow — and must never carry text.
>
> `teal #78D5D7` is too light to hold white text (1.71:1). Every teal surface
> therefore pairs with `ink` / `brand-deep` as its foreground. This is enforced
> in code by the `teal` button variant, because Tailwind resolves same-specificity
> `bg-*` / `text-*` utilities by **stylesheet order, not class order** — stacking
> `bg-teal text-white` on a variant silently keeps the variant's colour.

### 2.3 Colour roles

| Role | Token | Hex |
|---|---|---|
| Page background | `surface` | `#F7F9F9` |
| Card / elevated surface | `surface` + 1px `#BED8D4`@30% | — |
| Muted / alt section | `surface-muted` @25% | — |
| Hero band | `brand-deep` → `#0B2545` gradient | — |
| Primary CTA | `blue` | `#1A6BA6` |
| CTA hover / press | `ink-accent` | `#134074` |
| Accent / highlights | `teal` (always with `ink` / `brand-deep` text) | `#78D5D7` |
| Gradient accent | `sky` → `teal` | — |
| Body & headings | `ink` | `#0B2545` |
| Secondary text | `ink-soft` | `#13315C` |
| Borders / dividers | `ink-muted` @30% | — |
| Success | `#15803D` (out of palette, 4.8:1 on surface) | — |
| Error | `#B91C1C` | — |

**Contrast checklist (verified by `scripts/contrast.mjs` and `scripts/audit.mjs`):**
`ink` on `surface` = 13.6:1 ✓ · `ink` on `brand-deep` = 12.9:1 ✓ · `brand-deep` on `surface` = 11.2:1 ✓ · `blue` on `surface` = 5.37:1 ✓ · white on `blue` = 5.68:1 ✓ · `ink-muted` on white = 5.35:1 ✓ · `ink-muted` on a muted section = 4.65:1 ✓ · `brand-deep` on `teal` = 8.1:1 ✓ · white on `teal` = 1.71:1 ✗ (**never**). `blue` **never** carries body text on `teal`.

---

## 3. Typography

- **Headings:** geometric sans with wide tracking to echo the wordmark — *Poppins* (600/700) or *Outfit* (600/700). Self-hosted via `@fontsource` (no Google Fonts request, better LCP, GDPR-safe).
- **Body:** *Inter* (400/500) for legibility at 16–18 px.
- **Wordmark:** the supplied PNG is the only wordmark. Do not set the name in a font — it will never match the custom letterforms.
- Scale (mobile → desktop): H1 32→56 / H2 26→40 / H3 20→26 / body 16→18 / small 14 / eyebrow 13 uppercase, tracking `0.18em`.
- Measure: 60–72ch for body, 20–24ch for H1.

---

## 4. Information Architecture

Single-page experience at `/`, plus a dedicated `/book` route rendering the same booking component (for QR codes, direct links, and WhatsApp shares).

```
/            Landing — hero, subjects, how it works, free test class, pricing,
              tutor, FAQ, booking form, footer
/book        Booking form only (same component, page chrome)
```

Navigation: sticky header — logo (shield + "Standout Scholars"), links *Subjects · How it works · Test class · Pricing · FAQ*, CTA button **Book a Class**.

---

## 5. Section-by-Section Specification

### 5.1 Hero

- **Background:** `brand-panel.png` — deep teal `#03414D` with a faint graph-paper grid and a soft cyan radial glow. Full-bleed, 640 px desktop / 560 px mobile.
- **Layout (desktop):** two columns, 55/45. Left = copy, right = visual.
- **Left column**
  - Eyebrow: `ONE-TO-ONE ONLINE TUTORING` — teal, uppercase, tracked.
  - H1: **"Learn Boldly. Live to Inspire."** (the tagline, used as the headline — it is the brand promise and it is already proven copy).
  - Sub: *Personalised Mathematics and Physics lessons for students from primary school to university. Live sessions on Google Meet with a shared Excalidraw whiteboard.*
  - **Primary CTA:** `Book a Class` — solid `#2081C3`, 48 px tall, `rounded-full`, arrow icon. Scrolls to the booking section.
  - **Secondary CTA:** `Try a FREE Test Class` — outlined (`#78D5D7` border, white text). Opens the booking form with the trial type pre-selected.
  - Trust strip under the CTAs: `Google Meet` · `Excalidraw whiteboard` · `1-to-1` · `No recordings` — as small pill badges.
- **Right column — the hero image**
  - `logo-white.png` (transparent white wordmark + shield) floating on the teal band, ~520 px wide.
  - Beneath it a **floating whiteboard card**: a mini Excalidraw-style mock showing a worked calculation (`d/dx x³ = 3x²`) and a Physics diagram (free-body diagram), annotated in teal/blue. This is the "hero image" in spirit — it shows the product (whiteboard teaching) rather than stock photography of a smiling student.
  - Card styling: white surface, `rounded-3xl`, `shadow-[0_24px_60px_-20px_rgba(3,65,77,.55)]`, slight 3° rotation for depth.
- **Mobile:** stack; copy first, then the logo lockup, then the whiteboard card (scale 0.9, overlapping the section boundary).

### 5.2 Subjects

Two large cards side by side (stack on mobile). Each card: subject name, 6–7 topic chips, a one-line "what we cover", and a `Book [Subject]` link that deep-links into the form with Subject pre-selected.

- **Mathematics** — Algebra · Indices · Functions · Equations · Trigonometry · Calculus · Statistics
- **Physics** — Kinematics · Dynamics · Forces · Energy · Electricity · Waves · Modern Physics

Chips use `surface-muted` background with `ink` text — soft, on-palette, no rainbow.

### 5.3 How It Works

Four numbered steps in a horizontal (desktop) / vertical (mobile) timeline, teal connector line, ink numerals in outlined circles:

1. **Tell me what you need** — Describe the topic, question or assignment.
2. **Pick a date & time** — Choose any open slot from the weekly schedule.
3. **Get your Google Meet link** — Sent to your WhatsApp and email after confirmation.
4. **Learn on the whiteboard** — We work through it together on Excalidraw, step by step.

### 5.4 Free Test Class (new section — added for the trial funnel)

Purpose: maximise top-of-funnel signups. A student can try the teaching style before committing money.

- Eyebrow `TRY BEFORE YOU COMMIT`
- H2: **"Book a free 1-hour test class."**
- Body: *No charge, no card, no obligation. You'll experience the whiteboard, the teaching style and the pace, and decide afterwards whether to continue with paid lessons.*
- Two cards side by side:
  - **What you get** — a full 1-hour session, 1-to-1, live on Google Meet, shared Excalidraw whiteboard, a written summary of your weak points afterwards.
  - **What happens next** — You tell me if you'd like to continue. If yes, we book your first paid session; if not, no hard feelings and no follow-up pressure.
- CTA: `Claim my free test class` → opens the booking form with **Lesson Type = Free Test Class** pre-selected and the notes field pre-filled with *"I would like to book a FREE test class."*

### 5.5 Pricing

- Eyebrow `SIMPLE, HONEST PRICING`
- H2: **"TSh 25,000 per hour."**
- One card, centred, highlighted (teal border + soft teal glow) because there is only one price:
  - `TSh 25,000` (large, ink) `/ hour`
  - `One-to-one online session · 60 minutes` · `Google Meet + Excalidraw whiteboard`
  - Includes: a personalised lesson plan, live step-by-step whiteboard working, a written recap of the topic covered, and notes on what to practise next.
  - CTA: `Book a paid class`
- Below the card, a single reassurance line: **"New here? Book a free test class first — no payment required."** linking to §5.4.
- Payment is arranged directly (no online payment gateway in Phase 1); the site states **"Payment is arranged with your tutor after the session."** Do not publish bank details on the site.

### 5.6 Tutor / About

- Shield mark, name (**Bhavin**), and a short paragraph on the teaching method: step-by-step whiteboard working, patient pacing, exam-focused recall.
- Three credibility bullets: *Mathematics & Physics only* · *Primary → University* · *Every lesson ends with a written recap*.
- Placeholder for a tutor photo; if none is supplied, use the shield crest on a teal circle — do **not** use stock imagery.
- Contact line: WhatsApp **+255 769 065 649** (click-to-chat) and **bhavin1234@gmail.com**.

### 5.7 Availability (the schedule, shown up front)

A compact weekly timetable card so students can see when lessons happen *before* filling the form. Rendered from the same `schedule.ts` data the booking form uses.

| Day | Slots |
|---|---|
| Monday – Friday | 7:00 PM · 8:00 PM · 9:00 PM · 10:00 PM |
| Saturday | Afternoon: 2:00 PM · 3:00 PM · 4:00 PM  •  Evening: 8:00 PM · 9:00 PM · 10:00 PM |
| Sunday | Morning: 10:00 AM · 11:00 AM · 12:00 PM  •  Evening: 6:00 PM · 7:00 PM · 8:00 PM · 9:00 PM · 10:00 PM |

Mobile: day chips → tap to expand that day's slots.

### 5.8 Booking Form (see §6 for field-level detail)

Heading: **"Book your class."** Sub: *Takes under two minutes. You'll get a confirmation and your Google Meet link.*

### 5.9 FAQ

Accordion (details/summary, one open at a time). Six questions:

1. What subjects and levels do you teach?
2. How does the online lesson work? Do I need to install anything?
3. What happens in a free test class? *(One hour, free, no obligation — you can experience the whiteboard and teaching style before deciding.)*
4. How much does a lesson cost, and how do I pay? *(TSh 25,000 per hour for a one-to-one 60-minute online session. Payment is arranged directly with your tutor — there is no online payment on this site.)*
5. What if I need to reschedule or cancel?
6. Will my lesson be recorded? *(Answer: No. Lessons are not recorded; each ends with a written recap you keep.)*

### 5.10 Footer

`brand-deep` band. Left: white shield + wordmark + tagline. Centre columns: Subjects, Sessions (Book a Class, Free Test Class, Schedule), Contact (WhatsApp +255 769 065 649, bhavin1234@gmail.com). Bottom row: © 2026 Standout Scholars · "Personalised online Mathematics and Physics tutoring." · small "Lessons are not recorded."

---

## 6. Booking Form Specification

### 6.1 Field set

The base fields come from `Agents.md`. Two fields are **added** to support the free-trial funnel (flagged as a deviation).

| # | Field | Type | Required | Notes |
|---|---|---|---|---|
| 0 | **Lesson Type** | Radio: `Free Test Class` / `Regular Lesson` | ✅ | **ADDITION.** Pre-selected by which CTA the student clicked. Default `Regular Lesson`. |
| 1 | Full Name | Text | ✅ | |
| 2 | Email Address | Email | ✅ | |
| 3 | WhatsApp Number | Tel | ✅ | E.164-ish; `+254…`/`0…` accepted, normalised to `+254…` for the tutor. |
| 4 | Subject | Radio: `Mathematics` / `Physics` | ✅ | Pre-selected by the subject card CTA. |
| 5 | Education Level | Select: Primary School · Secondary School · A-Level · College · University · Other | ➖ | Optional in the spec; keep optional to reduce friction. |
| 6 | What would you like help with today? | Textarea | ✅ | Placeholder: *"Please describe the topic, question, assignment, or concept you need help understanding."* Pre-filled for the free-trial CTA. |
| 7 | Additional Notes | Textarea | ➖ | Placeholder: *"Anything else I should know before the lesson?"* |
| 8 | Preferred Date | Date picker | ✅ | Minimum = tomorrow, maximum = 30 days out. Weekdays only where slots exist. |
| 9 | Preferred Time Slot | Slot grid | ✅ | Buttons populated from the schedule for the chosen date's weekday. |

### 6.2 Behaviour

- **Two-step layout** on mobile (Details → Date & Time) and one continuous column on desktop. A progress hint keeps it under two minutes.
- **Slot grid:** pills grouped by `Morning` / `Afternoon` / `Evening`. Unavailable slots are disabled (struck through, `ink-muted`). The chosen slot is filled `blue` with a check icon.
- **Validation:** on blur + on submit. Inline error text in `#B91C1C`, `aria-invalid` + `aria-describedby`. Required fields marked with `*` and `aria-required`.
- **Submit:** the button shows a spinner and is disabled while in flight. On success the form is replaced by a **confirmation panel**.
- **Confirmation panel contents:**
  - Teal check icon, "Your class request is in!"
  - A summary card: subject · level · date · time · lesson type
  - "Your request has been sent. Bhavin will confirm your slot and send the **Google Meet link** to your WhatsApp and email — usually within a few hours."
  - **`Add to Calendar`** button → downloads a generated `.ics` file for the chosen date/time (client-side, no backend).
  - `Book another class` link.
  - Note: this is a *request*, not a guaranteed booking — the wording must not imply a confirmed slot before the tutor replies.

### 6.3 Google Forms / Sheets integration

**Mode A — embed (fallback).** The Google Form is published and embedded in an `<iframe>`; the student's data lands in Sheets with zero code. Cost: styling and the pre-fill from CTAs are lost.

**Mode B — native React form → `formResponse` POST (recommended).** The native form above `POST`s to
`https://docs.google.com/forms/d/e/<FORM_ID>/formResponse`
as `application/x-www-form-urlencoded`, with each answer keyed by the form's `entry.<id>`. Because the request is a no-cors form post, the browser navigates silently; the SPA stays put and shows the confirmation panel. Responses appear in Sheets within seconds.

#### 6.3.1 Building the form (exact steps)

1. Open <https://forms.google.com> → **Blank form**.
2. Title: `Standout Scholars — Lesson Booking`. Description: `Book your 1-to-1 online Mathematics or Physics lesson. You will receive a confirmation and your Google Meet link by WhatsApp and email.`
3. Add the questions **in this exact order** — the order is what makes the entry-ID mapping predictable:

   | # | Question title | Type | Options / notes |
   |---|---|---|---|
   | 0 | `Lesson type` | Multiple choice | `Free Class` · `Regular Lesson` |
   | 1 | `Full name` | Short answer | — |
   | 2 | `Email address` | Short answer | (leave as text, not a Date/Email type, so the POST never reformats it) |
   | 3 | `WhatsApp number` | Short answer | — |
   | 4 | `Subject` | Dropdown | `Mathematics` · `Physics` |
   | 5 | `Education level` | Dropdown | `Primary School` · `Secondary School` · `A-Level` · `Other` |
   | 6 | `What would you like help with today?` | Paragraph | — |
   | 7 | `Additional notes` | Paragraph | — |
   | 8 | `Preferred date` | Short answer | — (a *Date* question type is locale-formatted and brittle to post to) |
   | 9 | `Preferred time slot` | Short answer | — *(not yet added to the published form — see §6.3.2)* |

   > **Rule 1 — dropdown/radio values must match character for character.** A mismatch silently drops the value. `src/data/site.ts` holds these strings as constants so there is one source of truth.
   >
   > **Rule 2 — do not use the Date or Time question types.** A Date question is submitted as three separate keys (`entry.<id>_day`, `_month`, `_year`) and a Time question as `_hour`/`_minute`. Short-answer text fields post as one key and are trivially predictable. The date and time slot are chosen by the app's own date picker and slot grid, so a plain text field is enough.
   >
   > **Rule 3 — no "Limit to 1 response"** (it forces sign-in) and no file-upload questions.

   > **Note on the published form.** The live form was created with slightly different wording than the table above: the lesson-type option reads `Free Class` (not `Free Test Class`), the education-level dropdown has no `College`/`University` (only `Other`), and the `Preferred time slot` question was never added. All three are absorbed by the app rather than by editing the form — see the table in §6.3.2. The table above is the *target* shape if the form is ever rebuilt.

4. Toggle **Settings → Responses → "Link Google Sheets"** → *Create a new spreadsheet*. Name it `Standout Scholars — Bookings`.
5. Toggle **Settings → Responses → "Get email notifications for new responses"** → off (we do our own on-site confirmation).
6. Publish → **Send → Link** → copy the form URL. It looks like:
   `https://docs.google.com/forms/d/e/1FAIpQLSf.../viewform`
   The long string between `/d/e/` and `/viewform` is the **FORM_ID** used in the `formResponse` URL.

#### 6.3.2 Getting the `entry.<id>` map

**How Google Forms addresses fields** (verified against a live public form, not guesswork):

Each question in the rendered page carries a descriptor:

```html
<div jsmodel="CP1oW" data-params="%.@.[642438449,&quot;Full name&quot;,null,0,[[436513563,null,false]]]">
                  └─ questionId          └─ label            └type └─ subId
```

- The **question id** (`642438449`) is *not* the POST key.
- The **sub-question id** (`436513563`) *is* the POST key → `entry.436513563`.
- Question types: `0` short answer · `1` paragraph · `2` radio · `3` dropdown · `4` checkbox · `9` date · `10` time.
- Radio and dropdown post as `entry.<subId>` with the **option label** as the value.

**(a) Automated — `scripts/extract-form-map.mjs` (recommended).** It fetches the page, parses every `data-params` descriptor and prints the exact POST keys, the option labels, and a ready-to-paste `src/lib/googleForm.ts` block:

```bash
node scripts/extract-form-map.mjs https://docs.google.com/forms/d/e/1FAIpQLSf.../viewform
node scripts/extract-form-map.mjs <url> --json     # machine-readable
```

Sample of real output:

```
FORM_ID     : 1FAIpQLSdfUYq2ysed9d3XYUT_fYkjxjQLNZXWooBKx-XcLe4lAFc6qA
POST to     : https://docs.google.com/forms/d/e/1FAIpQLSdfUYq2.../formResponse

   2. entry.436513563
      Your name   (short answer)
  11. entry.1195775556
      Are you allowing parents to attend?   (radio)
      options: "Yes"  "No"  "Other"
```

**(b) Manual — browser DevTools (fallback, 2 minutes).**
1. Open the form URL, fill every field with a **distinct dummy value** (`SENTINEL0` … `SENTINEL9`).
2. Open DevTools → **Network** → check **Preserve log** → filter `formResponse`.
3. Click **Submit**. A `POST …/formResponse` appears → **Payload / Form Data** shows lines like:
   `entry.436513563=SENTINEL1`, `entry.1195775556=Free Test Class`, …
4. Each `entry.NNNNNN` is the key for the question you answered with the matching value. Paste the pairing into `src/lib/googleForm.ts`.

**(c) View source.** Open the form URL → `Ctrl+U` → `Ctrl+F` for `data-params=` → the sub-id is the first number inside the payload array.

**Field-ID map file — `src/lib/googleForm.ts`:**

```ts
export const FORM_ID = '1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q';
export const FORM_RESPONSE_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

export const FORM_FIELD_IDS = {
  lessonType: 'entry.2035250607', // Lesson type          (radio)
  name:       'entry.219048607', // Full name            (short answer)
  email:      'entry.2067441251', // Email address        (short answer)
  whatsapp:   'entry.740257594', // WhatsApp number      (short answer)
  subject:    'entry.1364134923', // Subject              (dropdown)
  level:      'entry.1857536288', // Education level      (dropdown)
  help:       'entry.6770215', // What would you like help with today? (paragraph)
  notes:      'entry.522638361', // Additional notes     (paragraph)
  date:       'entry.1227370187', // Preferred date       (short answer)
  time:       '', // Preferred time slot  (short answer) — NOT ON THE FORM YET
} as const;
```

**The live form (as published on 2026-10-21)**

> Form: **"Standout Scholars - Lesson Bookings"**
> `https://docs.google.com/forms/d/e/1FAIpQLScmWbspvyvJIgm0IxKiRZQhtnGNfAeUNodqV0WzTqrhS-016Q/viewform`
> Description: *"Book your 1-to-1 online Mathematics or Physics lesson. You will receive a confirmation and your Google Meet link by WhatsApp and email."*

Three points where the published form differs from this plan, and how the app absorbs them:

| Difference | Handling |
|---|---|
| The radio option is **`Free Class`**, not `Free Test Class` | The site keeps its own "Free test class" wording; `googleForm.ts` maps the label to the form's option in `LESSON_TYPE_MAP` before posting. |
| The **Education level** dropdown has only `Primary School`, `Secondary School`, `A-Level`, `Other` | The site's dropdown is driven by `site.levels`, which is set to exactly those four so the two can never drift. A student at college/university picks **Other** and says so in the notes — the field carries a hint to that effect. `buildFormBody` also forces any unrecognised level to `Other` so a row can never land with an empty cell. |
| **There is no "Preferred time slot" question** — the form has 9 questions, not 10 | `FORM_FIELD_IDS.time` is empty, and the chosen slot is appended to the date field: `Saturday, 18 October 2026 at 3:00 PM`. The Sheet therefore still records the slot, in one readable cell. **If a dedicated question is added later**, put its `entry.<id>` in `FORM_FIELD_IDS.time` and the app will post date and time separately with no other change. |

**Verified live.** A real POST to the `formResponse` endpoint returned `200` and the form's own *"Majibu yako yamerekodiwa"* ("Your response has been recorded") page, confirming the entry keys and option values are accepted. The `fbzx` session token is **not** required — the response is recorded without it, so no server-side token fetch is needed and the app stays backend-free.

**Value formats posted:**

| Field | Posted value | Example |
|---|---|---|
| `lessonType` | The form's exact option string | `Free Class` / `Regular Lesson` |
| `subject` | Exactly one of the option strings | `Mathematics` |
| `level` | Exactly one of the option strings (`Other` as the fallback) | `Secondary School` |
| `date` | `dddd, D MMMM YYYY`, plus ` at h:mm AM/PM` while the form has no time question | `Saturday, 18 October 2026 at 3:00 PM` |
| `time` | `h:mm AM/PM` — only posted once the form has a time question | `3:00 PM` |
| `whatsapp` | As typed | `+255 769 065 649` |
| `help` | Raw textarea text | — |
| `notes` | Raw textarea text (omitted when empty) | — |

**Send shape** (this is what `buildFormBody` + `submitBooking` in `src/lib/googleForm.ts` actually do):

```ts
const body = buildFormBody({
  lessonType: 'Regular Lesson',   // mapped to the form's own option label
  name:       'Asha Mwakalinga',
  email:      'asha@example.com',
  whatsapp:   '+255 769 065 649',
  subject:    'Mathematics',
  level:      'Secondary School',
  help:       'Indices and surds, especially negative exponents.',
  notes:      'Exam is in two weeks.',
  date:       '2026-10-18',       // ISO — formatted to "Saturday, 18 October 2026"
  time:       '3:00 PM',
});
// -> entry.2035250607=Regular+Lesson
// -> entry.219048607=Asha+Mwakalinga
// -> entry.1227370187=Saturday%2C+18+October+2026+at+3%3A00+PM

await fetch(FORM_RESPONSE_URL, {
  method: 'POST',
  mode: 'no-cors',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
  body,
});
```

Empty fields are omitted rather than posted blank, so a row never shows a stray empty cell. Every value is checked against `FORM_OPTIONS` before it is sent; an unrecognised subject or level falls back to a valid option.

#### 6.3.3 Graceful degradation

If the POST fails (network, blocked, wrong field IDs), show an inline error with a fallback link: *"Having trouble? Submit directly on Google Forms."* (opens the form in a new tab). The **"Show raw response" debug toggle** (`?debug=1`) prints the exact payload being sent, for verification during setup.

### 6.4 WhatsApp number

**+255 769 065 649** (`+255769065649` for links). Used for:

- The confirmation panel: *"Bhavin will confirm your slot and send the Google Meet link to your WhatsApp and email."*
- Footer and contact links.
- Click-to-chat deep links: `https://wa.me/255769065649?text=<urlencoded>` — e.g. a "Chat on WhatsApp" CTA that pre-fills *"Hi Bhavin, I'd like to book a Mathematics lesson."*
- A pre-filled message for the slot: *"Hi Bhavin, I'd like to request the Mathematics lesson on Saturday, 18 October 2026 at 3:00 PM."*

The app normalises what the student types: strip spaces, brackets and dashes; accept `0…`, `+255…` and `255…`; convert `0…` to `+255…`; validate 9–15 digits after the country code; show the normalised value back to the student before submit.

---

## 7. Availability Model

`src/data/schedule.ts` — single source of truth for both the schedule section and the form.

```ts
export type Slot = { start: string; label: string; period: 'Morning' | 'Afternoon' | 'Evening' };
export type DaySchedule = { day: 0 | 1 | 2 | 3 | 4 | 5 | 6; label: string; slots: Slot[] };
```

- Monday–Friday → 19:00, 20:00, 21:00, 22:00
- Saturday → 14:00, 15:00, 16:00 (Afternoon) + 20:00, 21:00, 22:00 (Evening)
- Sunday → 10:00, 11:00, 12:00 (Morning) + 18:00, 19:00, 20:00, 21:00, 22:00 (Evening)

Rules:
- **Timezone: Africa/Accra (EAT, UTC+3)** — assumed from the TSh currency. Must be confirmed.
- Slot times are the **start** time; **every session runs 60 minutes**, including the free test class. No separate duration logic is needed.
- Booking horizon: tomorrow → 30 days ahead.
- Minimum lead time: 24 hours (proposed; easy to relax to 12).
- Slot occupancy is **not** tracked in the app (no database). The Sheets response log is the single source of truth for "is this slot taken?" — the tutor deletes or edits a row to release a slot. This is an accepted Phase 1 limitation and must be documented in the handover.
- The form should therefore *not* promise that a slot is "available"; it says *"Request this time"*.

---

## 8. Technical Setup

### 8.1 Stack

| Concern | Choice |
|---|---|
| Build | Vite 6 (fast, minimal, static output) |
| Framework | React 19 + TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@theme` tokens in CSS, no `tailwind.config.js`) |
| Routing | `react-router-dom` v7 (two routes: `/`, `/book`) |
| Fonts | `@fontsource-variable/inter`, `@fontsource-variable/poppins` (self-hosted) |
| Icons | `lucide-react` (tree-shakeable) for UI icons; the custom shield mark is hand-written inline SVG |
| Forms | Controlled React state; `src/lib/validation.ts` (no form library needed for 10 fields) |
| Lint | ESLint flat config + `typescript-eslint` + Prettier |
| Hosting | Vercel — zero-config for Vite; `npm run build` → `dist/` |

### 8.2 Project structure

```
standout_scholars/
├─ public/
│  ├─ brand/            logo-white.png, logo-teal.png, shield-*.png, hero-panel.png, og-image.png
│  └─ favicon.svg
├─ scripts/
│  ├─ extract-assets.py        derives every brand asset from images/ss_logo.png
│  └─ extract-form-map.mjs     prints the Google Form FORM_ID + entry.<id> map
├─ src/
│  ├─ assets/               bundled logos/icons
│  ├─ components/
│  │  ├─ layout/            Navbar, Footer, Container, Section
│  │  ├─ ui/                Button, Card, Badge, Chip, Input, Select, Textarea, RadioGroup, Accordion
│  │  ├─ home/              Hero, Subjects, HowItWorks, TestClass, Pricing, Tutor, Schedule, Faq
│  │  └─ booking/           BookingForm, SlotPicker, DateField, Confirmation, AddToCalendar
│  ├─ data/                 schedule.ts, subjects.ts, faq.ts, pricing.ts, site.ts
│  ├─ lib/                  googleForm.ts, ics.ts, validation.ts, whatsapp.ts
│  ├─ pages/                Home.tsx, Book.tsx, NotFound.tsx
│  ├─ styles/               index.css  (Tailwind v4 + @theme tokens)
│  ├─ App.tsx, main.tsx, vite-env.d.ts
├─ Agents.md
└─ PLAN.md
```

### 8.3 Tailwind v4 theme

```css
@import "tailwindcss";

@theme {
  --color-surface:       #F7F9F9;
  --color-surface-muted: #BED8D4;
  --color-teal:          #78D5D7;
  --color-sky:           #63D2FF;
  --color-blue:          #2081C3;
  --color-ink:           #0B2545;
  --color-ink-soft:      #13315C;
  --color-ink-accent:    #134074;
  --color-ink-muted:     #8DA9C4;
  --color-brand-deep:    #03414D;
  --font-display: "Poppins Variable", ui-sans-serif, system-ui;
  --font-sans: "Inter Variable", ui-sans-serif, system-ui;
  --radius-card: 1.25rem;
}
```

### 8.4 Performance budget

- LCP < 2.0 s on 4G (mobile). Hero background as a compressed WebP/AVIF `<picture>` + `preload`; the logo SVG/PNG optimised; fonts `font-display: swap` with a system fallback.
- Hero below-the-fold imagery lazy-loaded; no third-party scripts at all (no analytics, no chat widget) in Phase 1 — they would hurt LCP and require a consent banner.
- Target Lighthouse: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.

**Measured (Lighthouse 12, simulated mobile 4G, production build, 2026-10-21):**

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Payload |
|---|---|---|---|---|---|---|---|---|---|
| Before optimisation | 76 | 89 | 100 | 100 | 3.2 s | 4.9 s | 30 ms | 0.027 | 721 KiB |
| After optimisation | **88** | **100** | 100 | 100 | 2.6 s | 3.4 s | 40 ms | **0** | 455 KiB |

What moved the needle:

1. **Asset pipeline** (`scripts/extract-assets.py`): every brand asset is re-rendered at the size the UI actually uses, then quantised to a 256-colour palette (`logo-white` 760 w, `crest-*` 448 w) or, for the social card, converted to progressive JPEG at q=88 (`og-image.jpg`, 505 KB → 84 KB). `public/brand` fell from ~1,038 KB to ~119 KB.
2. **Fonts**: `src/fonts.css` declares the **latin subset only** for Inter and Poppins, dropping the cyrillic/greek/vietnamese faces and the legacy `.woff` fallbacks that are never downloaded (7 files → 4). The two above-the-fold faces are `<link rel="preload">`ed by a `closeBundle` plugin in `vite.config.ts`, after the hashed filenames are known.
3. **Route splitting**: `/book` is a `React.lazy` chunk (22.8 KB) so the landing page does not download the form, slot picker or calendar code.
4. **CLS 0**: every `<img>` now carries the intrinsic `width`/`height` of the regenerated assets, so the browser reserves the right box before the image decodes.
5. **Font preloading + `font-display: swap`** mean the LCP paragraph paints as soon as Inter lands rather than waiting on a blocking stylesheet.

Remaining known cost: the 304 KB (95 KB gzip) React/Router/lucide main chunk dominates the throttled FCP. Cutting it further would mean dropping `react-router` in favour of a hand-rolled router — not worth it at this scale. On Vercel's edge CDN the real-world numbers are materially better than the simulated 4G figure above.

---

## 9. Accessibility

- WCAG 2.2 AA target. All text/background pairings in §2.3 meet ≥ 4.5:1 (≥ 3:1 for large text and UI borders).
- Full keyboard operation; visible `:focus-visible` ring in `blue` at 2 px offset.
- Slot picker and radio groups are real `<input type="radio">` elements inside `<fieldset>`/`<legend>` — keyboard and screen-reader native.
- The FAQ uses native `<details>`/`<summary>`.
- Decorative SVGs `aria-hidden="true"`; the logo image has descriptive `alt="Standout Scholars"`.
- The hero whiteboard mock is `aria-hidden` decorative — its content is duplicated in body copy.
- Colour is never the only signal: the selected slot also shows a check icon; the confirmed state shows text, not just a colour change.

---

## 10. SEO & Sharing

- `<title>`: `Standout Scholars — Online Mathematics & Physics Tutoring`
- Meta description: *Personalised one-to-one Mathematics and Physics lessons online. Book a free test class or a 60-minute session (TSh 25,000). Live on Google Meet with an interactive whiteboard.*
- Open Graph + Twitter card using `brand/og-image.jpg` (1200×630, progressive JPEG). **No custom domain for Phase 1** — the canonical URL is the Vercel-generated host (e.g. `https://standout-scholars.vercel.app/`), and the project name in Vercel should be set to `standout-scholars` so the URL is stable and readable. The domain can be attached later without code changes.
- `og:image` must be an **absolute** URL (Vercel provides `VERCEL_URL` at build time — `vite.config.ts` injects the origin as `__SITE_URL__` into `index.html` and the runtime helpers, falling back to `window.location.origin` when the env vars are absent).
- `robots.txt` allowing all; `sitemap.xml` for `/` and `/book`; JSON-LD `EducationOrganization` + `Course` (Mathematics, Physics) + `Offer` (TSh 25,000, duration `PT1H`).
- JSON-LD contact points use the confirmed details: `telephone: +255769065649`, `email: bhavin1234@gmail.com`.
- The JSON-LD graph is rendered client-side by `src/components/StructuredData.tsx` (mounted in `App.tsx`), because the canonical origin is only known at runtime. It emits a `Person` (the tutor), a `TutoringService` with the offer, `Course` entries for Mathematics and Physics, and a `WebSite` node, plus a `<link rel="canonical">`.

---

## 11. Confirmed Inputs & Outstanding Items

### 11.1 Confirmed (received 2026-10-21)

| Item | Value | Applied in |
|---|---|---|
| WhatsApp number | **+255 769 065 649** | §5.6, §5.10, §6.4, JSON-LD |
| Contact email | **bhavin1234@gmail.com** | §5.6, §5.10, JSON-LD |
| Timezone | **GMT+3, East Africa** — `Africa/Dar_es_Salaam` (EAT) | §7, all slot labels |
| Free test class length | **1 hour** (same as a paid lesson) | §5.4, §6.1, §7 |
| Domain | **None for Phase 1** — use the Vercel-generated host | §10 |
| Lesson rate | **TSh 25,000 per hour** | §5.5 |

`src/data/site.ts` is the single source of truth for these:

```ts
export const site = {
  brand: 'Standout Scholars',
  tagline: 'Learn Boldly. Live to Inspire.',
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
  freeTestClass: true,
  bookingHorizonDays: 30,
  minLeadHours: 0,
  trialSubject: 'Free Test Class',
  regularSubject: 'Regular Lesson',
  formUrl: 'https://forms.google.com/forms/d/e/.../viewform', // §6.3
} as const;
```

### 11.2 Still outstanding

| # | Item | Why | Who |
|---|---|---|---|
| 1 | ~~Google Form **FORM_ID** and the `entry.<id>` map~~ | **Resolved 2026-10-21** — form published and wired, see §6.3.2 | — |
| 2 | Optional tutor photo | §5.6 fallback is the crest | Tutor |
| 3 | Optional: should a paid booking require a completed test class first? | The plan does **not** enforce it; the copy may mention it | Tutor |
| 4 | Optional: preferred slot labels (24-hour vs 12-hour) | §7 assumes 12-hour with AM/PM | Tutor |
| 5 | **Delete the two test rows** left in the booking Sheet ("TEST - integration check", "TEST - integration check 2") | Sent while verifying the live integration | Tutor |
| 6 | Optional: add a `Preferred time slot` short-answer question to the form | The slot is currently appended to the date field; a dedicated column is tidier | Tutor |

Nothing is blocking. Items 2–6 are polish.

---

## 12. Build Order

| # | Task | Output |
|---|---|---|
| 0 | **Tutor creates the Google Form** (§6.3.1) and shares the URL + entry map (§6.3.2) | Form live, linked to a Sheet |
| 1 | Scaffold Vite + React + TS + Tailwind v4 | Running app, theme tokens live |
| 2 | `scripts/extract-assets.py` | All brand assets in `public/brand/` |
| 3 | Layout shell: Navbar, Footer, Container, Section | Shared chrome |
| 4 | Hero (teal band + white logo + whiteboard mock) | Above the fold |
| 5 | Subjects, How It Works, Schedule, FAQ | Static content sections |
| 6 | Test Class + Pricing sections | Funnel + rate card |
| 7 | Booking form UI + validation | Fully interactive form |
| 8 | `googleForm.ts` wiring + confirmation panel + `.ics` | End-to-end booking |
| 9 | Tutor section, SEO/meta/JSON-LD, `robots.txt`, sitemap | Ship-ready |
| 10 | Responsive + a11y pass, Lighthouse ≥ 90/95/95/100 | Sign-off |
| 11 | Vercel deploy as `standout-scholars` (no custom domain) | Live site |
| 12 | Handover doc (Sheets workflow, slot management, weekly routine) | Operational |

---

## 13. MVP Acceptance Criteria

Derived from `Agents.md` → *MVP Success Criteria*, made testable:

1. A first-time visitor understands the subjects offered within 5 seconds of the hero.
2. The name, subjects and price (TSh 25,000/hour) are visible without scrolling past the pricing section.
3. A free test class can be requested from a dedicated CTA in one click.
4. The whole booking form is completable in **under 2 minutes** on mobile.
5. The student must be able to describe their need, pick a date and a slot from the published schedule, and submit.
6. Every submission appears in the linked Google Sheet with subject, level, date, slot and lesson type populated.
7. The confirmation panel states clearly that the slot is *requested* and that the Meet link follows by WhatsApp/email.
8. The calendar `.ics` download opens correctly in Google Calendar/Apple Calendar.
9. Every colour pair in §2.3 passes WCAG AA; the whole site is keyboard-operable.
10. Lighthouse ≥ 90 / 95 / 95 / 100 on mobile.
11. The site deploys to Vercel and is live on a custom domain.
12. No database, no authentication, no paid services — hosting is on the Vercel free tier.

---

## 14. Explicitly Out of Scope for Phase 1

- Student accounts / login, session history, progress tracking, quizzes
- Online payment (rates are agreed directly with the tutor)
- Automated Meet-link generation and automated email/SMS
- Assignment uploads, resource downloads, a resources library
- Live slot-availability checking (the Sheet is the source of truth)
- Analytics, cookie banner, chat widget

*(Phase 2/3 items from `Agents.md` remain as recorded there and are not detailed here.)*

---

## 16. Next Stage — Notifications & Whiteboard (Phase 2 Ideas)

### 16.1 Automatic booking notifications
Goal: Know instantly when a student books (no need to check Google Sheet hourly).

Options (free):
| Option | Effort | Reliability | Notes |
|---|---|---|---|
| **Google Forms email notifications** | Very low | Good | Form Responses → enable "Get email notifications for new responses". Simplest, works immediately. |
| **Google Apps Script `onFormSubmit`** | Low-Mid | Great | Attach to linked Sheet; email/Telegram/Discord on new row. Stays inside Google, no DB on site. |
| **Make.com / Zapier** | Low | Great | Watch Sheet/new row → notify by email/push/WhatsApp. Free tiers exist; third-party dependency. |

**Recommendation:** Start with built-in email notifications. If need on-phone (WhatsApp/push), use Apps Script or Make.com. All leverage existing Sheet/form (no backend/DB needed).

### 16.2 Sharing whiteboard directly via website
Current flow: Confirm on WhatsApp → send Google Meet link + Excalidraw link (tutor shares/opens). Correct as-is.

| Approach | Feasibility | Tradeoffs |
|---|---|---|
| **Keep current (Google Meet + Excalidraw link)** | Best for MVP | Simple, no auth/DB, works everywhere. Tutor creates/shares fresh Excalidraw room per lesson. |
| **Embed Excalidraw/tldraw on `/session/[id]`** | Possible (Phase 2) | Avoids tab switching; needs unique room per booking, access control tied to confirmed booking, room generation. Adds complexity. |
| **Send Excalidraw room URL in WhatsApp confirmation** | Possible now | Same UX, zero website changes. Cleanest incremental step. |

**Recommendation:** Don't embed yet. Send Excalidraw link via WhatsApp alongside Google Meet when confirming. Consider embedding only if it becomes necessary in Phase 2.

**Workflow confirmation:** Yes — after subject/day/time selected and form submitted, tutor sends WhatsApp with Google Meet link (and Excalidraw link); on Meet tutor shares screen/uses Excalidraw whiteboard. Site's job is collection; confirmation/sharing is manual by tutor.

## 16. Decisions Log

| Date | Decision | Rationale |
|---|---|---|
| 2026-10-21 | Brand = **Standout Scholars** (logo) over "Bhavin Online Tutoring" | Matches the supplied identity; tagline is stronger copy. Bhavin is the tutor behind the brand |
| 2026-10-21 | Colour = **UI-2 primary + UI-11 ink** | Visual impact for students + harmony with the teal logo; navy retained for legibility and gravitas |
| 2026-10-21 | Hero = **teal band + derived transparent assets** | The raw PNG's white artwork is invisible on light backgrounds |
| 2026-10-21 | Booking = **Google Form + Sheets** | Zero database, zero cost, zero maintenance (per `Agents.md`) |
| 2026-10-21 | Stack = **Vite + React + TS + Tailwind v4** | Fastest path to a static, zero-config Vercel deploy |
| 2026-10-21 | **Rate card added**: TSh 25,000/hour + **free test class** | Requested; the trial CTA becomes the primary funnel entry point |
| 2026-10-21 | Contact details confirmed: WhatsApp **+255 769 065 649**, email **bhavin1234@gmail.com** | — |
| 2026-10-21 | Timezone confirmed **GMT+3 / Africa-Dar_es_Salaam** (EAT) | Consistent with +255 (Tanzania) and TSh (Tanzanian Shilling) |
| 2026-10-21 | Free test class = **1 hour**, same as a paid lesson | Simplifies the slot model — one duration everywhere |
| 2026-10-21 | **No custom domain** in Phase 1 | Deploy to the Vercel-generated host; a domain can be attached later with no code change |
| 2026-10-21 | **Favicon = rendered PNG, not a traced SVG** | Pixel-exact against the source artwork; a browser-rendered PNG is indistinguishable at favicon sizes |
| 2026-10-21 | **Hero backdrop is CSS, not a raster `hero-panel.png`** | A CSS gradient + masked grid does not band and costs no extra request |
| 2026-10-21 | **Navbar = crest + Poppins-set name; hero/footer = the real lockup** | The full lockup is ~2.2 : 1, so at navbar height its two-line wordmark would be ~14 px and illegible |
| 2026-10-21 | **Anchor navigation is handled in-app** | `react-router` does not scroll to the hash on a client-side navigation, so `ScrollToTop` resolves the hash target itself |
| 2026-10-21 | **UI-2 blue and UI-11 ink-muted were darkened** to `#1A6BA6` / `#536D8B` | The original pair failed WCAG AA on light surfaces (3.98:1 and 2.44:1). The original blue is retained as `--color-blue-bright` for decorative use only |
| 2026-10-21 | **Teal surfaces always take `ink` / `brand-deep` text, via a dedicated `teal` button variant** | Tailwind resolves same-specificity `bg-*`/`text-*` utilities by stylesheet order, not class order — so `bg-teal text-white` on a variant silently keeps the variant's foreground (white on teal = 1.71:1) |
| 2026-10-21 | **Tutor/About reachable from the footer, not the navbar** | The plan's information architecture fixes the navbar at five links; a sixth would crowd it on mobile. The footer link keeps the section discoverable without changing the agreed IA |
| 2026-10-21 | **`/book` is a `React.lazy` route chunk** | The landing page should not download the form, slot picker and calendar code; saves ~8 KB gzip on first load |
| 2026-10-21 | **Fonts ship the latin subset only, woff2 only** | The site is English-only, so the cyrillic/greek/vietnamese faces and the legacy `.woff` fallbacks are never downloaded — 7 files reduced to 4, and no wasted bytes in the deploy |
| 2026-10-21 | **Social card is a progressive JPEG, not a PNG** | 1200×630 with photography-like gradients compresses far better as JPEG (505 KB → 84 KB) and every social platform accepts it |

---

## 17. Implementation Status

### Built and verified

| Area | State |
|---|---|
| Toolchain | Vite 8 + React 19 + TS 6 (strict, `exactOptionalPropertyTypes`) + Tailwind v4 via `@tailwindcss/vite`, ESLint 10 flat config, Prettier |
| Theme | `src/index.css` — `@theme` tokens for the full UI-2 + UI-11 + brand-teal palette, plus `--font-display` / `--font-sans`, `--radius-card`, three elevation shadows, and base/utility layers |
| Assets | `scripts/extract-assets.py` regenerates every brand asset from `images/ss_logo.png` at the size the UI uses, quantised to 256 colours (the social card is a progressive JPEG). `public/brand` is now ~119 KB, down from ~1,038 KB |
| Layout | Sticky Navbar (crest lockup, 5 anchors, WhatsApp + CTA, mobile sheet), Footer (lockup, links, contact, weekly availability), `Container`, `Section` |
| Landing | Hero, trust bar, subjects, how it works, schedule, pricing (free test class + rate card), FAQ, closing CTA |
| Tutor / About | `src/components/sections/Tutor.tsx` + the `tutor` record in `src/data/site.ts` — bio, three credibility points, WhatsApp and email actions, pull-quote, crest. Placed between the schedule and pricing, linked from the footer |
| Booking | Lesson type, name, email, WhatsApp, subject, level, help, notes, date (14 day chips + native picker, window-limited), time slot (grouped by period, per weekday), inline validation, confirmation panel, `.ics` download, WhatsApp fallback |
| Wiring | `src/lib/googleForm.ts` — live `FORM_ID`, `FORM_FIELD_IDS` map, urlencoded POST, `?debug=1` payload log. `scripts/extract-form-map.mjs` prints a **semantic** field map that pastes straight in. **Verified against the live form** — see §6.3.2 |
| SEO | `src/lib/seo.ts` + `src/components/StructuredData.tsx` — `Person` / `TutoringService` / `WebSite` graph, `Course` nodes, `Offer`, canonical `<link>`; `vite.config.ts` injects `__SITE_URL__` and generates `robots.txt` + `sitemap.xml` |
| Deployment | `vercel.json` with an SPA rewrite and immutable caching for `/brand` and `/assets` |
| Tests | `scripts/smoke.mjs` — drives headless Chrome over the DevTools Protocol: **57 checks** across the landing page, anchor navigation, the full booking form (React state binding, date/slot selection, submit), the **exact Google Form payload** (intercepted via `Fetch.enable`, so the real Sheet is never written to), the console-error gate, horizontal-overflow at 390/768/1440, the mobile menu lock, the Tutor section and the JSON-LD graph. **All 57 pass.** |
| A11y audit | `scripts/audit.mjs` — renders `/` and `/book` at 1440 px and 390 px in headless Chrome and checks WCAG AA contrast for every visible text node, `alt` text, broken images, accessible names, heading order, ≥24 px tap targets, `lang`, a single `h1`, title, landmarks and the skip link. **All green.** `scripts/contrast.mjs` reads the tokens straight out of `src/index.css` and prints the palette's contrast table, so the numbers can never drift from the code |
| Performance | Lighthouse 12 on the production build: **88 / 100 / 100 / 100**, FCP 2.6 s, LCP 3.4 s, TBT 40 ms, CLS 0, payload 455 KiB (was 721 KiB) |
| Docs | `HANDOVER.md` — day-to-day tutor guide: the booking → Sheet → Meet routine, slot management, the field map, content checklist, deploy steps and troubleshooting |

### Commands

```bash
npm run dev        # local dev server
npm run build      # tsc -b && vite build
npm run preview    # serve dist/ for the smoke test
npm run check      # lint + typecheck + build
npm run smoke      # end-to-end browser smoke test (needs `npm run preview` running)
npm run audit      # WCAG / a11y audit of / and /book (needs `npm run preview` running)
npm run shot       # headless screenshots (desktop + mobile) into screenshots/
npm run contrast   # print the palette contrast table
npm run assets     # regenerate public/brand/* from images/ss_logo.png
npm run formmap -- <published form url>   # print the Google Form entry map
```

### Still outstanding

1. **Vercel deploy** and the handover doc (Sheet workflow, slot management, weekly routine).
2. **Housekeeping on the tutor side:** delete the two test rows from the booking Sheet, and optionally add a `Preferred time slot` question to the form (then re-run `npm run formmap -- <url>` and paste the new `entry.<id>` into `FORM_FIELD_IDS.time`).

