# Deployment Checklist - Standout Scholars

Date: 2026-11-27
Scope: Final deployment readiness review. No application functionality modified.

## 1. Repository Structure

| Check | Status | Notes |
|---|---|---|
| Source layout | Pass | Standard Vite/React structure: `src/`, `public/`, `scripts/`, config files at root. |
| Entry points | Pass | `index.html`, `src/main.tsx`, `src/App.tsx`, routes `/` and `/book`. |
| Static assets | Pass | `public/brand/*`, `public/booked-slots.csv` present. |
| Build output | Pass (artifact exists) | `dist/` exists locally; should be rebuilt by Vercel in CI/deploy. |
| Unneeded artifacts ignored | Pass | `node_modules`, `dist`, `.env*`, logs, `screenshots`, `brand-reference` ignored. |
| Repo metadata/docs | Pass | `HANDOVER.md`, `BOOKING.md`, `PLAN.md`, `PRE_LAUNCH_REVIEW.md` present. |

## 2. .gitignore

| Check | Status | Notes |
|---|---|---|
| Dependencies ignored | Pass | `node_modules`. |
| Build outputs ignored | Pass | `dist`, `dist-ssr`. |
| Env files ignored | Pass | `.env`, `.env.local`, `.env.*.local`. |
| Logs/editor/OS noise ignored | Pass | log patterns, `.vscode/*` with extensions exception, `.idea`, `.DS_Store`. |
| Sensitive/generated local files ignored | Pass | `screenshots/`, `brand-reference/`, Python cache/venv. |
| Potential gap | Minor | No `.vercel` ignore entry; add if you ever run `vercel` locally and it creates project linkage files you do not want committed. |

## 3. Production Build Configuration

| Check | Status | Notes |
|---|---|---|
| Build command | Pass | `npm run build` = `tsc -b && vite build` (`package.json`). |
| Typecheck/lint scripts | Pass | `npm run lint`, `npm run typecheck`, `npm run check`. |
| Vite production config | Pass | `target: es2022`, `cssMinify: lightningcss`, `assetsInlineLimit: 2048`. |
| Site URL injection | Pass | `resolveSiteUrl()` uses Vercel env vars / `VITE_SITE_URL`; fallback to runtime origin in app behavior where applicable. |
| SEO artifacts | Pass | `robots.txt` and `sitemap.xml` emitted by Vite plugin during build; canonical/OG placeholders replaced. |
| Font preload optimization | Pass | `closeBundle` plugin injects preload for above-fold WOFF2 fonts. |
| Local build verification | Not run now | No build executed during this review per request; run `npm run check` before deploy. |

## 4. Vercel Compatibility

| Check | Status | Notes |
|---|---|---|
| Framework compatibility | Pass | Vite + React static site; Vercel preset Vite. |
| `vercel.json` present | Pass | Valid schema, SPA rewrite, immutable cache headers for `/brand/*` and `/assets/*`. |
| Output directory | Pass | `dist` (Vite default). |
| Build command | Pass | `npm run build`. |
| Node/npm | Pass (local) | Local: Node `v22.23.3`, npm `10.9.9`. Pin/confirm Vercel Node version in project settings if needed. |
| Serverless/API dependencies | N/A | No backend/API routes required for MVP. |

## 5. SPA Routing

| Check | Status | Notes |
|---|---|---|
| Client router | Pass | React Router used; routes include `/` and `/book`. |
| Vercel rewrite | Pass | `vercel.json` rewrites non-API paths to `/index.html`. |
| Direct URL refresh | Expected pass | `/book` should load on refresh with current rewrite rule. Verify once on deployed URL. |
| Static SEO files | Pass with note | `robots.txt` and `sitemap.xml` are emitted as assets; rewrite excludes `api/*` only, but Vercel serves existing static files before SPA fallback in typical config - verify on deploy. |

## 6. Environment Variables

| Variable / Source | Required | Status | Notes |
|---|---|---|---|
| `VERCEL_PROJECT_PRODUCTION_URL` | No (auto on Vercel) | Pass | Used for canonical/sitemap/robots origin at build time. |
| `VERCEL_URL` | No (auto on Vercel) | Pass | Fallback origin source. |
| `VITE_SITE_URL` | Optional | Pass | Manual override if needed; not required. |
| `.env` files | No for MVP | Pass | No secrets required. `.gitignore` covers env files. |
| Google Form/Sheet URLs | Configured in code | Pass | `site.formUrl`, `site.bookedSlotsCsvUrl`, `FORM_ID` in source; public by design. |

## 7. Security and Privacy Considerations

| Check | Status | Notes |
|---|---|---|
| Secrets in repo | Pass | No API keys/secrets required; env files ignored. |
| Personal data handling | Caution | Booking collects name, email, WhatsApp, learning details; stored in Google Form/Sheet under tutor's Google account. |
| Published booked-slots CSV | Caution | Must publish **Date,Time only** tab. Never publish personal columns. |
| Public form endpoint | Known limitation | Google Form `entry.*` IDs and endpoint visible in client; direct POST bypass possible. |
| Submission integrity | Known limitation | `no-cors` POST gives opaque response; app cannot confirm Google acceptance. |
| Double-booking guarantee | Known limitation | Grey-out uses published CSV and can lag/race; not authoritative. Acceptable for manual-confirmation MVP. |
| Transport | Pass | HTTPS on Vercel/Google endpoints. |

## 8. Google Form Integration

| Check | Status | Notes |
|---|---|---|
| Form configured | Pass | `FORM_ID` set; `FORM_CONFIGURED` true. |
| Field mapping | Pass | `FORM_FIELD_IDS` pinned in `src/lib/googleForm.ts`. |
| Option mapping | Pass | Lesson type/subject/level mapped to exact form labels; unsupported level falls back to `Other`. |
| Date/time handling | Pass | Date formatted long; time appended to preferred date because no dedicated time question on form. |
| Re-mapping process | Pass | `npm run formmap -- <form url>` documented. |
| Deployment check | Required | Submit a real test booking on production and confirm row appears in correct Sheet/tab; delete test row after. |

## 9. Google Sheets Integration

| Check | Status | Notes |
|---|---|---|
| Booking record | Pass | Linked Google Sheet is source of truth for tutor confirmations. |
| Booked-slot feed | Pass | Site reads published CSV from `site.bookedSlotsCsvUrl`. |
| CSV format | Pass | Parser accepts header/no-header, common date/time formats; malformed rows skipped. |
| Privacy-safe publish | Required | Publish only derived Booked Slots tab with `Date,Time`. |
| Failure mode | Pass | Fetch timeout/failure falls back to showing all schedule slots; no booking block. |
| Freshness | Known limitation | Published sheet can lag ~1-5 min; communicate "request, not confirmed". |

## 10. Mobile Responsiveness Concerns

| Check | Status | Notes |
|---|---|---|
| Responsive layout | Likely pass | Tailwind responsive classes used across sections/forms. |
| Touch targets/forms | Likely pass | Standard input/button components; date/time controls use native input + button groups. |
| Automated/mobile audit | Not run now | `npm run smoke`/`npm run audit` not executed in this review. |
| Pre-deploy manual check | Required | Verify `/` and `/book` on iOS Safari + Android Chrome: nav, hero CTA, schedule readability, date picker, slot selection, form submit, confirmation panel, WhatsApp/mailto links. |

## 11. Deployment Blockers

| Blocker | Severity | Status | Action |
|---|---|---|---|
| No automated pre-deploy check run in this review | Medium | Open | Run `npm run check` before pushing/deploying. |
| Production smoke test not run | Medium | Open | After deploy, submit a real booking test and verify Sheet row + booked-slot CSV behavior; delete test row. |
| Booked Slots CSV publication may be misconfigured | Medium | Open | Confirm `site.bookedSlotsCsvUrl` points to published Date/Time-only tab in production. |
| Double-booking race/bypass | Low for MVP | Accepted risk | Keep manual confirmation flow; monitor volume; implement Apps Script lock if conflicts increase. |
| No `origin` git remote configured | Operational | Open | Add GitHub remote before first push. |

**No code-level deployment blocker identified.** Deployable for MVP with the operational checks above.

## 12. Exact Git Commands - First Push to New GitHub Repository

Run from repo root: `C:\Users\User\Documents\Vibe_coding\Projects\standout_scholars`

```powershell
# 1) Verify state
git status
git branch --show-current

# 2) Commit review docs (optional but recommended)
git add PRE_LAUNCH_REVIEW.md DEPLOYMENT_CHECKLIST.md
git commit -m "Add pre-launch review and deployment checklist"

# 3) Create an EMPTY new repo on GitHub (no README/license/.gitignore)
#    then add it as origin (replace placeholders)
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git

# 4) Verify remote
git remote -v

# 5) Push main branch and set upstream
git push -u origin main
```

If GitHub repo was initialized with files and you need to reconcile (use carefully):

```powershell
git pull --rebase origin main
git push -u origin main
```

## 13. Vercel Deployment Notes

1. **Import project** in Vercel from the GitHub repo.
2. **Framework preset**: Vite.
3. **Build command**: `npm run build`.
4. **Output directory**: `dist`.
5. **Install command**: default (`npm install`) is fine; lockfile present.
6. **Node version**: set to a compatible current LTS/22.x in Vercel Project Settings if build environment differs.
7. **Environment variables**: none required for MVP. Optional `VITE_SITE_URL=https://your-domain.com` only if you want explicit canonical origin override.
8. **Deploy**: trigger production deploy from `main`.
9. **Post-deploy checks**:
   - Open `/` and `/book` directly; refresh `/book` (SPA rewrite).
   - Verify `robots.txt` and `sitemap.xml` contain correct production origin.
   - Submit a real test booking; confirm row in Google Sheet.
   - Confirm booked slot appears greyed out after published CSV refresh (expect lag).
   - Delete test booking row/data as needed.
   - Check mobile layout and WhatsApp/mailto links.
10. **Custom domain**: add domain in Vercel; HTTPS automatic. No code change needed because origin is resolved from Vercel env/runtime.
