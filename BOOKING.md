# Booking Reliability — Slot Availability & Double-Booking

A record of the double-booking issue observed on 2026-10-24, the root-cause
analysis, the four options considered, and the recommendation. Update the
**Status** and **Decision log** sections as this progresses.

---

## 1. Status

| | |
|---|---|
| **Raised** | 2026-10-24 |
| **Severity** | Medium — no data is lost, but the tutor has to disappoint a student or reshuffle |
| **Decision** | **Option B + Option A** |
| **Implementation** | **Done** |
| **Affects** | The time-slot picker on `/book`, the Google Form, and the booking Sheet |

---

## 2. What was observed

Two prospective students each booked a **Free Test Class** for
**Sunday 25 October 2026 at 10:00 AM**. Both submissions were accepted, and both
rows were recorded in the booking Sheet.

At the time the second booking arrived, the first booking had not yet been
confirmed — no Google Meet link had been sent — but the slot was already spoken
for.

**Expected:** once a slot has been requested, it should no longer appear as
available to anyone else.
**Actual:** every slot in the picker always looks available, regardless of what
is already in the Sheet.

> Note: this is **not** a defect in the booking code. The confirmation screen
> already states, correctly, *"The slot is requested, not confirmed."* The
> mismatch is that the **picker** presents itself as live availability while
> being built from a static weekly schedule.

---

## 3. Root cause

The slot grid is derived entirely from `src/data/schedule.ts` — the fixed weekly
availability — minus a "too soon" filter (`minLeadHours` / `bookingHorizonDays`
in `src/data/site.ts`). It has no knowledge of existing bookings.

Four independent reasons the browser cannot know a slot is taken:

1. **Static site, no backend.** The booking Sheet is only readable with the
   tutor's Google credentials. There is no server that could query it.
2. **The form POST is fire-and-forget.** `submitBooking()` posts with
   `mode: 'no-cors'`, so the response is opaque — the browser cannot even read
   whether Google accepted or rejected the submission.
3. **The Google Form is public.** Anyone holding the form URL can submit
   directly to it, bypassing the site and any client-side logic entirely.
4. **Even with read access there is a race.** A published Sheet is cached for
   roughly 1–5 minutes, and two people can submit in the same instant. A
   check-then-submit done purely in the browser can always be beaten.

**Conclusion:** a grey-out that is *guaranteed* correct requires some
authoritative check-and-claim step that is not the browser. It can, however, be
made accurate in practice for all but a handful of seconds, and the guarantee
can be made real by moving the booking write behind a small Google-side script.

---

## 4. Options

### Option A — Policy and copy only

**What:** Keep the current architecture. Make the "request, not a reservation"
model explicit, and give the tutor a fallback time to offer immediately.

- Add to the booking page and confirmation panel: *"Slots are first-request-wins.
  I confirm every booking within a few hours — if your time has just gone, I'll
  come back to you with the nearest alternative."*
- Optionally add a "second choice" / "preferred alternative" field so an
  alternative is already on file when there is a clash.
- State a service level (e.g. confirmed within 3 hours, 08:00–22:00 EAT).
- Optionally extend `minLeadHours` so nobody can book a slot starting in the
  next 24 hours (reduces "I need it in an hour" pile-ups).

**Guarantee:** none. Two students can still request the same slot.

**Pros:** costs nothing, no new moving parts, zero risk, honest. Immediately
makes the current behaviour look deliberate rather than broken.

**Cons:** does not solve the stated problem — the slot still looks open.

**Effort:** ~30 minutes. **Files:** `src/components/booking/BookingForm.tsx`,
`ConfirmationPanel.tsx`, `src/data/site.ts` (copy/SLA), possibly `src/index.css`
(no change expected).

---

### Option B — Published "Taken slots" tab

**What:** Publish a derived, privacy-safe view of the bookings, and have the
site read it to grey out slots that are already requested.

**How:**

1. In the booking Sheet, add a tab named `Taken` with a formula over the
   responses tab, e.g. `=QUERY(Bookings!E2:E, "select E where E is not null")`
   — **date and time only**, never names, emails or phone numbers.
2. Publish *that tab only* to the web (File → Share → Publish to web), and use
   its CSV/JSON endpoint, e.g.
   `https://docs.google.com/spreadsheets/d/e/<PUB_ID>/pub?gid=<GID>&single=true&output=csv`.
3. On `/book`, fetch that endpoint once on load (and on date change), parse the
   requested slots, and mark them `disabled` in the slot grid with a short
   "already booked" label.
4. If the fetch fails, fall back silently to today's behaviour — never block a
   booking because the sheet was unreachable.

**Guarantee:** partial. Slots already in the Sheet disappear, but the published
view lags by roughly 1–5 minutes, and the public form URL can still be used to
bypass the site.

**Pros:** keeps the current stack (static, no backend, no database, no cost);
removes the overwhelming majority of clashes; small and readable change.

**Cons:** a few minutes of stale data; requires a manual Sheet tab + a publish
step; the tutor must remember that the published tab is world-readable (only
date/time, never personal data); one extra network request on `/book`.

**Effort:** ~half a day, including confirming that Google's published-sheet
endpoint sends permissive CORS headers (it is widely used for this, but should
be spiked before committing).

**Files:** new `src/lib/takenSlots.ts`; `src/components/booking/DateSlotPicker.tsx`
(disable + label taken slots); `src/components/booking/BookingForm.tsx` (wire the
fetch); `src/data/site.ts` (published-sheet URL); `src/index.css` if a new
disabled style is needed; `scripts/smoke.mjs` and `scripts/audit.mjs` to cover it.

---

### Option C — Apps Script booking endpoint (the real fix, inside the current constraints)

**What:** Move the booking write behind a small Google Apps Script web app bound
to the same Sheet. The script performs an atomic check-and-claim, so two
simultaneous requests cannot both succeed. It also exposes the taken slots for
the picker.

**How:**

1. Create an Apps Script project bound to the booking Sheet.
2. `doPost(e)`:
   - take the `LockService.getScriptLock()` (wisdom: a few seconds' timeout),
   - read the target date + time, scan existing rows for a match,
   - if taken → return `{ ok: false, reason: 'taken' }`,
   - else append the row, release the lock, return `{ ok: true }`.
3. `doGet(e)` with `?action=taken&from=…&to=…` → return the requested slots as
   JSON, so the picker can grey out real availability with no cache delay.
4. Deploy as a web app ("Execute as: me", "Who has access: anyone"), and point
   `submitBooking()` at its `/exec` URL.
5. Remove the public Google Form link from the site so the only write path is
   the locked endpoint.

**Known implementation risks to verify early:**

- Apps Script `doPost` needs a **simple request** to avoid a CORS preflight —
  post as `Content-Type: text/plain` with a urlencoded body, not `application/json`.
- The script appending rows into the tab that the Google Form also writes to
  must match that tab's column order exactly. Alternatively, make the script the
  **only** writer and keep the form unlisted as a tutor-side fallback.
- Response body length and quota limits are generous for this volume, but worth
  a sanity check.

**Guarantee:** yes, within the sheet — the lock makes the check-and-append atomic.
(It still can't stop someone with the raw form URL, which is why step 5 matters.)

**Pros:** genuine fix; no new database, no new account, no cost; keeps the Sheet
as the single source of truth; the same endpoint serves live availability.

**Cons:** one deploy step and a small amount of Google-specific code to
maintain; the CORS/simple-request detail is fiddly; harder to test locally
(the smoke test would need to intercept a different URL).

**Effort:** ~1 day including testing. **Files:** new `apps-script/Code.gs` (kept
in the repo for reference) + deployment notes in `HANDOVER.md`;
`src/lib/googleForm.ts` (repoint, handle `{ok:false}`); `DateSlotPicker.tsx`;
`BookingForm.tsx`; `src/data/site.ts`; `scripts/smoke.mjs`.

---

### Option D — Serverless function + key-value store

**What:** A Vercel (or Netlify) function with an atomic reserve against
Upstash Redis / Vercel KV / Supabase, writing to the Sheet afterwards.

**Guarantee:** yes — the strongest of the four.

**Pros:** conventional, testable, framework-native; easy to add rate limiting,
spam checks and logging later.

**Cons:** introduces a database and API keys — directly against the Phase 1
constraints in `Agents.md` ("No authentication. No database requirement.") —
plus a second hosting surface, secrets to rotate, and a free-tier dependency
that can change. Overkill for one tutor and a handful of bookings per week.

**Effort:** ~1–2 days plus account setup. **Not recommended for Phase 1.**

---

## 5. Comparison

| | Guarantee | Effort | New infrastructure | Keeps "no DB" rule | Fixes the complaint |
|---|---|---|---|---|---|
| **A** Policy + copy | None | ~30 min | None | Yes | No (makes it honest) |
| **B** Published "Taken" tab | Partial (1–5 min lag, form bypass) | ~half a day | Published Sheet tab | Yes | Mostly |
| **C** Apps Script endpoint | **Yes** | ~1 day | Apps Script web app | Yes | **Yes** |
| **D** Function + KV | Yes | ~1–2 days | Serverless + database | No | Yes |

---

## 6. Recommendation

1. **Do A regardless.** It costs almost nothing and makes the current behaviour
   read as a deliberate "request" model rather than a broken "booking" model.
2. **Do B if the goal is the visible grey-out soon.** It removes most clashes and
   stays inside the current stack. Accept that it is best-effort, not a
   guarantee.
3. **Do C if bookings become steady, or if a clash is ever costly** (e.g. a
   paying student, or a free-class lead that matters to the funnel). It is the
   only option that genuinely answers "the slot must not be bookable twice"
   while keeping the Sheet and avoiding a database.
4. **Skip D** unless the product grows well past a single tutor.

A practical sequencing: **A now → B this week → C when volume justifies it.**
B's fetch layer can be written so that swapping its data source to C's
`?action=taken` endpoint later is a one-file change.

---

## 7. Immediate handling of the 2026-10-24 clash

- [ ] Open the Sheet and compare the two rows' **timestamps**; the earlier row
      wins the 10:00 AM slot.
- [ ] Message the first student to confirm 10:00 AM and send the Google Meet link.
- [ ] Message the second student with an apology and the nearest alternatives —
      11:00 AM or 6:00 PM on the same Sunday.
- [ ] Record the outcome in the decision log below.

---

## 8. Decision log

| 2026-10-25 | **Option B + Option A implemented** | Published "Booked Slots" CSV (Date/Time only) wired to site; slots greyed out as "Already requested"; validation blocks taken slots; policy copy added to picker/form/confirmation. `minBookDate()` changed to allow today; `minLeadHours` set to 0. No Apps Script/backend added. | Yes |
| 2026-10-25 | **Current day visibility fixed** | Today now appears in picker; slots only hidden when start time passes or already booked. | Yes |

---

## 9. Related

- `PLAN.md` §7 (Availability Model) and §15 (Risks — "Slot double-booking (no DB)") and §16 (Next Stage — Notifications & Whiteboard)
  should be updated once a decision is made.
- `HANDOVER.md` §3 (Managing the schedule) and §2 (day-to-day booking routine).
- `src/data/schedule.ts` — the static weekly availability.
- `src/lib/googleForm.ts` — the current write path (`submitBooking`).
- `src/components/booking/DateSlotPicker.tsx` — builds the slot grid.
