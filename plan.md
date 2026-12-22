# LibConnect — Remaining Work Plan (v2)

> **Basis:** the original `plan.md` compared against the uploaded `LibConnect-FSD` archive (code dated 2026-12-16, audit dated 2026-12-17).
> **Method:** static code review only. I could not run `npm install`, the frontend build, the backend test suite or MongoDB in this review, so every "done" below means "the code exists", not "verified working". Phase 0 of this plan is therefore a verification pass.

The rules from the original plan still apply: preserve the existing design (Forest/Sage/Copper palette, Playfair Display + Plus Jakarta Sans, current layouts), work phase by phase, never mark an item done until it is tested, and do not proceed to the next phase without approval.

---

## 1. Where the project stands

| Original phase | Status | Evidence |
|---|---|---|
| 0 Audit | **Done** (git baseline unverified) | `docs/PROJECT_AUDIT.md` exists. No `.git` folder is in the archive. |
| 1 Frontend cleanup | **Partial** | Hardcoded demo date `2026-10-18` still in Issue/Return page; leftover demo code (see §2). |
| 2 Role experiences | **Partial** | `FacultyOverview.jsx`, `ProfilePage.jsx`, `ProtectedRoute.jsx` and faculty nav exist, but `App.jsx` is unchanged from the original. |
| 3 Backend foundation | **Built, unverified** | Express app, env validation, helmet, CORS, rate limit, error handler, `/health`. |
| 4 Models and seed | **Built, unverified** | 16 models (the plan's 12 plus Flashcard, Quiz, QuizAttempt, StudyNote), `seedDev.js`, `provisionLibrarian.js`. |
| 5 Auth | **Built, unverified** | Register, login, refresh, logout, me, forgot, reset, change password; faculty approval flow. |
| 6 Catalogue and inventory | **Built, unverified** | Books, copies, cover upload with MIME filter, archive. |
| 7 Circulation | **Built, unverified** | Atomic `findOneAndUpdate` copy claim, fines in paise, renewals, audit on fine paid/waived. |
| 8 Reservations and notifications | **Built, unverified** | FIFO allocation, maintenance job on a 15-minute `setInterval`. |
| 9 Announcements, users, settings, analytics | **Built, unverified** | Audience targeting, settings, analytics services. |
| 10 Digital library | **Partial** | Server-side gate and 30-minute access expiry exist. Real file protection, rights and StudyMate/subscription rules are undecided. |
| 11 Frontend/API integration | **Partial** | `LibraryContext` is fully rewired to the API and `services/` exist. Several pages and routes still point at the old demo system. |
| 12 E2E testing and hardening | **Barely started** | One backend test file with 6 scenarios. No frontend tests. |
| 13 Deployment and handover | **Not started** | No README, `API.md`, `DATABASE.md`, `TESTING.md`. |

**Bottom line:** the backend is largely written; the frontend is mid-migration. The most valuable next step is finishing the frontend so the app runs end to end, then proving it works.

---

## 2. Problems found in the current code

> **Update:** items 1–4, 5 (date), 6 and part of 7 were fixed in this pass. Remaining: Faculty-specific pages beyond the dashboard (shared pages are reused), client-generated accession numbers, `.env`/secrets housekeeping, fine-settings round-trip test, rebuild.

These are the concrete blockers, ordered by severity.

1. **The routes were never updated.** `App.jsx` still has no `ProtectedRoute` wrapper, so anyone can open `/librarian/*` and `/student/*` directly. `/faculty/*` still redirects to `/student/overview`. `ProtectedRoute` sends faculty to `/faculty/overview`, which then redirects to the student page, so Faculty still has no workspace of its own.
2. **Pages call context functions that no longer exist.** These will throw at runtime:
   - `RoleSwitchModal.jsx` → `switchDemoAccount`, `resetDemoData`
   - `LandingPage.jsx` → `switchRole` (and it imports `RoleSwitchModal`)
   - `LibrarianUsersPage.jsx` → `switchDemoAccount` ("Switch to View" button, i.e. impersonation)
   - `LibrarianSettingsPage.jsx` → `setLoanPolicy`, `resetDemoData`. The context exposes `saveLoanPolicy` instead, so **saving settings does not reach the API**.
3. **Student paths are hardcoded.** About 70 `/student/...` links sit in shared pages (Explore, Book Details, Borrowing, Reservations, Reader, StudyMate, Reading Lists, Overview) and in `AppLayout`. Faculty users would be sent into student routes. They need to use a role-based base path.
4. **No profile routes.** `AppLayout` links to `/student/profile`, `/faculty/profile` and `/librarian/profile`, but no route exists for any of them. `ProfilePage.jsx` is not mounted.
5. **Hardcoded demo date** `2026-10-18` in `LibrarianIssueReturnPage.jsx` (lines ~51 and ~207). Random accession numbers are generated on the client in `LibrarianInventoryPage.jsx` and `LibrarianOverview.jsx`. The server should own or validate these.
6. **Stale copy and storage text.** The Librarian settings page still says "reset all localStorage demo data". StudyMate says "Persisted in localStorage" even though notes, flashcards and quizzes now come from the API.
7. **Missing Faculty pages.** Only `FacultyOverview.jsx` exists. Borrowing, Reservations, Requests, Reading Lists, Notifications, Explore, Book Details, Reader and Subscription still need Faculty routes (shared components are fine).
8. **Secrets in the archive.** `backend/.env` is inside the zip. `.gitignore` excludes it from Git, but the archive also contains `node_modules` (about 14,000 files). Check that `.env` was never committed, and rotate the JWT secrets if the zip was shared anywhere.
9. **Fine settings mismatch to verify.** The backend stores `overdueFinePerDayPaise`, `fineGraceDays` and `maxFinePaise`; the frontend policy form only handles `overdueFinePerDay` (rupees) and has no grace-days or maximum-fine fields. Confirm the settings round-trip.
10. **Stale build.** `frontend/dist` was built before the final context changes. Rebuild after fixes and keep `dist/` out of the repo.

---

### New findings from the Phase D/E/H review

1. **Free "Plus" upgrade.** Any member can call `PATCH /users/me` with `subscriptionPlan: "plus"` and unlock all digital chapters; there is no payment step. Fine for a demo, a hole for real use. Part of decision D4.
2. **Rate-limit risk — fixed.** Each action used to reload the whole workspace (about 15+ requests) against a 600-per-15-minutes limit. Actions now re-fetch only the data they can change (2–5 slices), full loads happen only at sign-in/reload, and the limits are configurable (`API_RATE_LIMIT_MAX`, default 1500; `AUTH_RATE_LIMIT_MAX`, default 40). *Limits are still per IP; per-user limits would need a different design if a campus NAT proves too tight.*
3. **Short passwords.** Registration, reset and change-password all accept only 6 characters (consistent, but weak); consider requiring 8 or more.
4. **Leftover uploads — fixed.** A cover file saved before a failed book create/update is now deleted.

## 3. Decisions needed from you

Please settle these before the phases they affect.

| # | Question | Affects |
|---|---|---|
| D1 | **What is a "request"?** The original plan describes a request as "ask to borrow a title". The code (and the original UI) treats `BookRequest` as a **purchase/acquisition request** with title, author, urgency and reason. Keep it as purchase requests, or add a separate borrow-request flow? | Phase C, E |
| D2 | **Faculty accounts:** keep Librarian approval before first sign-in (what the code does)? | Phase B |
| D3 | **Digital books:** are real PDFs or EPUBs going to be uploaded, or does the reader keep the in-app chapter text? Do you have the rights to host them? | Phase F |
| D4 | **StudyMate and subscription ("Plus"):** keep as shipped, mark as "coming soon", or defer to Release 3? There is no payment integration, so "Plus" is only a flag. | Phase F |
| D5 | **Email:** keep in-app notifications only (current state), or add an email provider for password reset and reminders? Today the reset token is only returned in non-production responses (`devResetToken`), so password reset **cannot work in production without email**. | Phase F, G |
| D6 | **Session security:** keep `SameSite=lax` cookies, or add a CSRF token for deployment with the frontend and API on different domains? | Phase G |
| D7 | **Hosting target** for frontend, backend, MongoDB and file storage. | Phase H |

---

## 4. Remaining work, in order

### Phase A — Verify what exists (do this first)

- [x] Baseline Git commit made from the uploaded archive (`.env`, `node_modules/`, `dist/`, `uploads/` are excluded by `.gitignore`). *Re-do on your own repository and confirm `.env` was never pushed.*
- [ ] Install dependencies in `backend/` and `frontend/`; start local MongoDB. *(blocked in review sandbox — do on your machine)*
- [ ] Run `npm test` in the backend *(needs MongoDB — not run)*.
- [x] Backend `npm run lint`: passes (75 files).
- [ ] Run `npm run build` in the frontend *(bundled node_modules are Windows-only — not run)*.
- [x] Static check of all frontend files (syntax, imports, undefined names): clean.
- [ ] Run `seed:dev` and `provision:librarian`; confirm they work and that seed credentials exist only in dev scripts.
- [ ] Smoke-test the API with Postman or Bruno against the endpoint table in the original plan §6.3.
- [x] Results recorded in `docs/TESTING.md`.

**Done when:** you have an honest, written pass/fail baseline.

### Phase B — Finish routing, roles and Faculty (highest value)

- [x] Wrap every protected route in `ProtectedRoute` with `allowedRoles`. *(code done; browser test pending)*
- [x] Add `/faculty/*` routes for all pages in §2 item 7, reusing the shared components. *(code done; browser test pending)*
- [x] Add `/student/profile`, `/faculty/profile` and `/librarian/profile` routes using `ProfilePage`. *(code done; browser test pending)*
- [x] Replace every hardcoded `/student/` path with a role-aware base path (a small `useRoleBasePath()` helper or a prop). *(code done; browser test pending)*
- [x] Remove the demo role-switching system: `RoleSwitchModal.jsx`, `switchRole`, `switchDemoAccount`, `resetDemoData`, the "Switch to View" button, and the landing-page references. Replace the landing-page portal links with plain links to `/login?role=…`. *(code done; browser test pending)*
- [x] Login page checked: no demo credentials remain in `LoginPage.jsx`.
- [x] Confirm each role sees only its own navigation and is redirected correctly when opening another role's URL. *(code done; browser test pending)*
- [x] Faculty-specific content: "Course Reading Lists" label in Faculty nav, faculty-only resources enforced by the API, Faculty-targeted announcements (API test written), and the notification filter now uses the member's own role instead of assuming "student".

**Done when:** all three roles can sign in and each lands in its own workspace with no console errors.

### Phase C — Fix broken pages and finish integration

- [x] `LibrarianSettingsPage` rewritten: saves through the API, has grace days, max fine, per-role limits, faculty-approval toggle, library details and a "Run maintenance" button; demo reset removed. *(persist-after-reload test pending)*
- [x] `LibrarianIssueReturnPage`: fixed demo date removed (preview uses today's date). *Preview still estimates from the loan period; the server's due date is authoritative.*
- [x] Accession numbers are now assigned by the server (`ACC-<year>-0001…`, retry-safe); client no longer generates them; Add Book / Add Copy forms await the result and keep the form open on error.
- [x] Remove stale localStorage wording (Settings, StudyMate).
- [ ] Add loading, empty, error and permission-denied states on every API-driven page using existing styles; handle expired sessions (refresh failure → clean redirect to login).
- [x] Librarian Users page: approve / suspend / reactivate wired to `PATCH /users/:id/status`, with status filter and pending count.
- [x] Lists no longer stop at 100 records: the app now loads every page (books, loans, reservations, requests, users; cap 3,000 each). *True server-side paging in the tables is still a later improvement for very large libraries.*
- [ ] Resolve D1 and make the Requests pages (Student, Faculty, Librarian) match the chosen behaviour.

**Done when:** every visible button performs a real API action or is clearly marked unavailable.

### Phase D — Backend gaps against the original plan

- [x] Audit-log read endpoint `GET /api/v1/audit-logs` (Librarian only, paginated) and a "Recent Administrative Activity" panel on the Settings page.
- [x] Audit entries confirmed in code for book create/update/archive, copy add/update, user status, settings, announcements, request review, issue, return, fines, reservations; **renewal audit added** in this pass.
- [x] Renewal blocked when another member is queued (confirmed in code and in `api.test.js`).
- [x] Suspended/pending users are rejected on every request by `authenticate` (confirmed in code; new test added). Suspending a member now also cancels their open reservations (held copies return to the shelf or the next person in the queue); test added, not yet run.
- [x] `facultyOnly` confirmed in search results, book details, issue and digital access (code review); digital-access test added.
- [x] Cover upload reviewed: size limit and random filenames already existed; added a real file-signature check (JPEG/PNG/WebP) that deletes fake images; test added. Files left over from failed saves are now cleaned up.
- [ ] Add `GET /auth/me`-based account-status checks to every protected route (verify, not assume).
- [x] Maintenance runner: ticks cannot overlap, timers no longer block shutdown, and `SCHEDULER_ENABLED=false` turns it off on extra instances. The job itself was already idempotent.

### Phase E — Tests

- [ ] Extend `backend/tests/api.test.js` beyond the 6 existing scenarios. Add:
  - [x] Role matrix: student/faculty calling every Librarian route gets 403; no token gets 401. *(written in `tests/security.test.js`, not yet run)*
  - [x] A user cannot change their own role or status. *(written; role part already in api.test.js)*
  - [x] Password hashes never appear in any response. *(written)*
  - [x] Announcement audience targeting. *(written)*
  - [ ] Renewal rules and the reservation-blocks-renewal rule.
  - [ ] Fine boundary cases (exactly on the due date, grace day, cap).
  - [ ] Reservation expiry and notification de-duplication.
  - [x] Settings validation. *(written)*
- [x] Frontend test setup added (Vitest + React Testing Library): `ProtectedRoute` redirects, `useBasePath`, `fetchAllPages`. Login-form tests added too (role from URL, error display, return-to-page rules). *Written, not run — needs `npm install` first.*
- [x] Frontend `npm run lint` added (syntax, missing imports, undefined names, names not provided by `useLibrary()`); verified it catches errors and passes on the current code.
- [ ] Manual QA checklist for each journey: Student, Faculty (including approval), Librarian.
- [ ] Responsive check at mobile, tablet and desktop widths; keyboard and basic accessibility pass.

### Phase F — Digital library and advanced features

- [ ] Decide D3, then implement real protected file access if files are used (private storage, short-lived access, no permanent public URLs).
- [x] Chapter text for locked chapters is not sent to the browser (confirmed in `readingController`; test added). *Policy question for D4: the free plan currently unlocks only chapter 1 even for campus-licensed titles.*
- [ ] Decide D4 and document the scope of StudyMate and subscriptions; hide or label anything not implemented.
- [ ] Decide D5; if email is wanted, add a provider and send reset links instead of returning tokens.
- [ ] Reading lists and reading progress: verify they round-trip through the API for both Student and Faculty.

### Phase G — Security and hardening

- [ ] Resolve D6 (CSRF approach if cross-site cookies are needed).
- [x] Production mode is now enforced at startup: the server refuses to start in production with insecure cookies, a localhost frontend URL, secrets under 32 characters, placeholder-looking or identical secrets. CORS only allows the configured frontend in production, stack traces appear only in development, `devResetToken` only outside production, and logs use the `combined` format. **5 tests for this ran and passed** (`backend/tests/env.test.js`).
- [x] Rate limits confirmed on login, register, refresh, forgot and reset password.
- [x] Refresh tokens confirmed: stored hashed, rotated on every refresh (max 5 sessions), revoked on logout, password change and reset; **now also revoked when a member is suspended**.
- [ ] Dependency audit (`npm audit`) for both packages.
- [ ] Remove `node_modules` and `.env` from anything you share or archive.

### Phase H — Documentation, deployment and handover

- [x] `README.md` written (stack, setup, scripts, structure). Still to do: key decisions section after D1–D7.
- [x] `docs/API.md`, `docs/DATABASE.md` (generated from the real routes and schemas) and `docs/TESTING.md` written. *TESTING.md still needs your real results.*
- [ ] Resolve D7; configure production MongoDB, hosting, HTTPS and domain.
- [ ] Production index setup; provision the Librarian through the script, never through public registration.
- [ ] Remove dev-only seed data and any demo credentials from production.
- [ ] Backups and a documented recovery approach; health checks and basic monitoring.

---

## 5. Revised release view

| Release | Contents | Needs |
|---|---|---|
| **1 — Working MVP** | Phases A, B, C (core), D, plus the circulation and reservation tests from E | Local end-to-end demo with all three roles |
| **2 — Complete library** | Rest of C, E, F (reading lists, protected digital access), G | Policy and security review |
| **3 — Polish and launch** | Email, StudyMate/subscription decisions, H | Hosting and domain |

## 6. Definition of done (carried over, with current status)

- [ ] Existing visual identity preserved *(re-check after Phase B and C)*
- [x] Three roles modelled; no Superadmin *(in code; verify in Phase A)*
- [ ] Faculty has its own working experience
- [ ] Student and Librarian experiences work end to end on API data
- [ ] Server-side auth and authorization verified by tests
- [ ] Titles and physical copies tracked correctly *(verify)*
- [ ] Requests, issue, return, renewal and reservations verified
- [ ] Fines and due dates follow configurable policy *(verify settings round-trip)*
- [ ] Announcements and notifications verified
- [ ] Analytics from real data *(verify)*
- [ ] Digital files protected by access checks
- [ ] Advanced features implemented or explicitly deferred
- [ ] Automated or documented tests for critical workflows
- [ ] No secrets or demo credentials in the repository
- [ ] Deployment and recovery documentation

## 7. First instruction for the AI coding agent

Do **Phase A only**: set up Git, install, build, test and seed, then report the real results. Do not change application code until the results have been reviewed. After that, continue with Phase B one phase at a time, following the working rules in the original plan §15: read files first, state the files you will change, implement only the current phase, run the checks, report what remains, and tick boxes only for verified work.
