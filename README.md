# Standout Scholars

![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A modern, static tutoring website for **Standout Scholars** — a one-to-one online tutoring platform focused on **Mathematics** and **Physics**. The site helps students understand the tutoring offer, view availability, and submit a lesson booking request through a simple, low-maintenance workflow.

## Project Overview

Standout Scholars is designed to make online tutoring easy to discover and easy to book. The platform provides a professional landing experience for prospective students and a streamlined booking flow for requesting lessons.

The tutoring service focuses on personalized **Mathematics** and **Physics** lessons delivered online. Sessions are conducted live through **Google Meet**, supported by a shared interactive whiteboard so students can work through problems step by step with the tutor.

### Purpose

- Present the Standout Scholars tutoring brand clearly and professionally.
- Allow students to request a lesson with minimal friction.
- Keep operational complexity low by using static hosting and Google-based booking tools.
- Support a manual tutor confirmation workflow appropriate for an MVP.

## Features

- **Online lesson booking** — Students can submit a booking request with their details, subject, education level, preferred date/time, and learning needs.
- **Subject selection** — Dedicated support for Mathematics and Physics tutoring.
- **Availability scheduling** — Weekly schedule and date/time slot picker based on configured availability.
- **Google Sheets integration** — Booking requests are submitted to a Google Form endpoint and recorded in the linked Google Sheet.
- **Booked slot grey-out logic** — The booking UI reads a published Booked Slots CSV and disables already-requested slots when data is available.
- **Google Meet workflow** — After a request is reviewed, the tutor manually confirms the slot and sends a Google Meet link to the student.
- **Responsive marketing site** — Homepage sections for hero, subjects, how it works, schedule, tutor, FAQ, and booking CTA.
- **Booking confirmation UX** — Confirmation panel includes booking summary and follow-up actions such as WhatsApp/email and calendar download.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| Icons | Lucide React |
| Linting / Formatting | ESLint, Prettier |
| Booking Data | Google Forms + Google Sheets (published CSV for booked slots) |
| Hosting | Vercel |
| Lesson Delivery | Google Meet + shared online whiteboard |

## Project Structure

```text
standout_scholars/
├── public/                  # Static public assets (brand, booked-slots.csv, etc.)
├── scripts/                 # Utility scripts (assets, form map, audit, contrast, shot)
├── src/
│   ├── components/          # Reusable UI, layout, section, and booking components
│   ├── data/                # Site content/config, schedule, FAQ, subject data
│   ├── lib/                 # Booking, dates, Google Form, booked slots, SEO utilities
│   ├── pages/               # Route pages (Home, Book)
│   ├── App.tsx              # App routes/layout
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles
├── index.html               # Vite HTML entry
├── package.json             # Scripts and dependencies
├── vercel.json              # Vercel SPA rewrites and cache headers
├── vite.config.ts           # Vite configuration
└── README.md                # Project documentation
```

## Local Development Setup

### Prerequisites

- **Node.js** 20+ recommended (project verified locally with Node 22.x)
- **npm** 10+ recommended

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/<your-username>/standout_scholars.git
   cd standout_scholars
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the app in your browser:

   ```text
   http://localhost:5173
   ```

## Build Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production build (`tsc -b && vite build`). |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint checks. |
| `npm run typecheck` | Run TypeScript project checks (`tsc -b --pretty`). |
| `npm run check` | Run lint, typecheck, and build. |
| `npm run format` | Format source files with Prettier. |

## Deployment Instructions (Vercel)

This project is configured for static deployment on **Vercel**.

1. Push the repository to GitHub.
2. In Vercel, click **Add New Project** and import the GitHub repository.
3. Use the following settings:

   | Setting | Value |
   |---|---|
   | Framework Preset | Vite |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` (default) |

4. Deploy the project.
5. After deployment, verify:
   - `/` loads correctly.
   - `/book` loads correctly on direct refresh (SPA rewrite).
   - Booking form submits to the configured Google Form.
   - Booked slots CSV is published and reachable.

> **Note:** The included `vercel.json` handles SPA rewrites and sets immutable cache headers for `/brand/*` and `/assets/*`.

## Booking Workflow

1. **Student visits the site** and navigates to the booking page.
2. **Student completes the booking form** by selecting a lesson type, subject, education level, preferred date, and available time slot.
3. **Client-side validation runs** to check required fields, date/slot availability, and already-requested slot conflicts.
4. **Booking request is submitted** to the configured Google Form `formResponse` endpoint.
5. **Google Form stores the response** in the linked Google Sheet, which acts as the booking record.
6. **Tutor reviews the request manually** in the Google Sheet.
7. **Tutor confirms the lesson** and sends the Google Meet link to the student via WhatsApp/email.
8. **Booked slots CSV is published** (Date/Time-only tab) so the site can grey out already-requested slots on future booking attempts.

## Known Limitations

- **No authoritative double-booking lock** — Booked-slot grey-out depends on a published CSV and may lag; direct Google Form submissions can bypass UI checks.
- **Opaque booking submission response** — The Google Form submission uses `no-cors`, so the frontend cannot confirm server-side acceptance.
- **Manual confirmation workflow** — The tutor must manually review bookings, confirm availability, and send Google Meet links.
- **No backend/database/authentication** — This MVP intentionally uses static hosting and Google-based tools for simplicity.
- **Client-side validation only** — Validation improves UX but is not a substitute for server-side enforcement.

## Roadmap / Future Enhancements

- [ ] Add authoritative booking check-and-claim (e.g., Google Apps Script or lightweight serverless endpoint).
- [ ] Add automated booking confirmation emails/messages.
- [ ] Add automated Google Meet link generation.
- [ ] Add tutor admin dashboard for booking management.
- [ ] Add spam protection/rate limiting for booking submissions.
- [ ] Add payment tracking or online payments.
- [ ] Add student accounts, session history, and learning resources.

## License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.
