# Tasks List

## Documentation loop
- Update [changelog.md](changelog.md) for every material change.
- Keep [readme.md](readme.md), [agent.md](agent.md), and [projectrules.md](projectrules.md) aligned with scope and decisions.

## Active — v2 program (see PR branch claude/app-audit-v2-redesign-vbsebf)
- [x] Phase 1: Hygiene — untrack .env, delete dead code/deps, extract + test schedule math, CI.
- [x] Phase 2: Persistence & auth — settings that survive sessions, same-origin auth redirect, offline cache, surfaced sync errors.
- [x] Phase 3: Decompose App.tsx into app/ + features/ modules (zero visual change), code splitting.
- [ ] Phase 4: Design system consolidation — one token set (OLED + amber + cyan), delete competing stylesheets.
- [ ] Phase 5: Mobile-first UX — responsive calendar cells, bottom sheets, 44px targets, swipe months, working mobile nav.
- [ ] Phase 6: Settings screen — profile, preferences, JSON/CSV export, trash manager. (Covers "profile settings UI" + export half of import/export.)
- [ ] Phase 7: PWA — installable, offline, icons, manifest.
- [ ] Phase 8: Level Curve — estimated relative T-level chart from ester half-lives (clearly-labeled estimate).
- [ ] Phase 9: Docs + optional CI deploy + final QA.

## Next
- [ ] Add validation for injection edit conflicts (duplicate same-day logs).

## Backlog (v2 roadmap — documented, not scheduled)
- [ ] Push reminders for upcoming injections (FCM + scheduled Cloud Function; requires Blaze plan).
- [ ] Injection-site rotation tracker (body map + next-site suggestion).
- [ ] Bloodwork log and trends (Total T, E2, hematocrit...).
- [ ] CSV import of injection history.

## Done (pre-v2)
- [x] Confirm tech stack choices (React + TS + Vite, Tailwind + shadcn/ui, shadcn Calendar).
- [x] Define Firestore schema for users, protocols, and injection logs.
- [x] Build initial dashboard and calendar wireframe.
- [x] Wire Firebase Auth state and Firestore reads/writes.
- [x] Build log injection and protocol restart forms.
- [x] Sync schedule generation to active protocol and injection history.
- [x] Populate `.env.local` with Firebase project credentials.
- [x] Deploy Firestore rules and Hosting configuration.
- [x] Initialize project docs and documentation loop.
- [x] Finalize full-screen 7-column calendar grid with large day cells that fill the viewport.
- [x] Consolidate all status, legend, and selected-day details into the header (no sidebar/footer panels).
- [x] Refine protocol presets: ED, EOD, E2D, E3D with clear selection state.
- [x] Refresh typography and palette to avoid neon green/black-heavy styling.
- [x] Build cycle management dashboard with live calendar preview.
- [x] Add cycle themes, optional end dates, and multi-layer calendar rendering.
- [x] Add trash/restore flows for protocols and injections.
- [x] Create Firebase project `deepshot` and deploy Hosting + Firestore rules.
- [x] Add high-resolution JPEG export for the calendar grid.
- [x] Redesign calendar-first layout for bolder hierarchy, larger day cells, and denser info.
- [x] Integrate DeepShot icon branding into favicon and key UI touchpoints.
