# Changelog

## Update policy
- Add an entry for every material change.
- Use date-stamped headings in YYYY-MM-DD format.
- Keep entries short and link to related tasks when relevant.

## 2026-07-23 — v2 Phase 1: hygiene, tests, CI
- Untracked `.env` from git (config now lives in `.env.local`; added `.env.example` template).
- Deleted ~1,000 lines of dead code: `App.tsx.backup`, particle-field (three.js), custom-cursor, bento-grid, unused ui primitives (neumorphic-button, glass-card, badge, select, tabs, separator, calendar), dead ScheduleCalculator component, `lib/{designSystem,colors,animations}.ts`, `useReducedMotion`, scaffold SVGs.
- Removed 11 unused dependencies: three, @react-three/fiber, @types/three, next-themes, react-day-picker, @radix-ui/react-{select,tabs,separator}, canvas-confetti (+types), @use-gesture/react.
- Extracted pure schedule/date math to `src/lib/schedule.ts` and formatting to `src/lib/format.ts`, with a vitest suite locking behavior (18 tests).
- **Fixed E3.5D scheduling bug**: `setDate()` truncates fractions, so twice-weekly protocols were silently scheduled every 3 days (drifting off Mon/Thu and disagreeing with the mg/week math). Fractional intervals now alternate 3/4 days correctly.
- Fixed `useMediaQuery` to use `useSyncExternalStore` (removes setState-in-effect lint error; correct first-render value).
- Removed the unreachable onboarding trigger (dead code — condition required `!user` inside a signed-in-only effect); correct re-trigger logic lands in Phase 2.
- Added vitest + testing-library tooling and a GitHub Actions CI workflow (lint, test, build on PRs and main).

## 2026-07-23 — v2 Phase 2: persistence, auth, data reliability
- **Preferences now persist across sessions**: new `useSettings` hook + `lib/settings.ts` — Firestore `users/{uid}.settings` is the source of truth with a localStorage cache for instant hydration and debounced writes. Focus mode, per-cycle visibility, and opacity survive reloads and sync across devices.
- Migrated the legacy write-only `settings {timezone, defaultProtocol}` doc and the `deepshot-onboarding-complete` localStorage flag into the versioned settings object.
- **Fixed mobile session loss**: `VITE_FIREBASE_AUTH_DOMAIN` now points at the serving domain (`deepshot.web.app`) so the sign-in redirect is same-origin (immune to Safari ITP / Chrome storage partitioning). Popup-first everywhere; redirect only when popups genuinely can't work; standalone PWA windows prefer redirect. Requires the one-time console checklist in readme.md.
- Enabled Firestore persistent local cache (offline reads, instant cold start, durable queued writes, multi-tab safe).
- Read errors no longer masquerade as deleted data: hooks keep last-known protocols/injections and the app shows a "Sync problem" toast.
- `createOrRestartProtocol` now merges only `settings.defaultProtocol` instead of rewriting the whole settings map with stale values.
- Onboarding trigger fixed (was unreachable): shows once for signed-in accounts with no data, dismissal stored in settings.
- Closing the sign-in popup no longer shows an error toast (deliberate cancel).

## 2026-07-23 — v2 Phase 3: decomposed the App.tsx monolith
- Split the 1,849-line `App.tsx` into `src/app/` (App shell ~490 lines, AppProviders, ErrorBoundary) + `src/features/{landing,calendar,cycles,log,stats,onboarding,learn}` + `src/components/layout/{AppShell,Header,MobileNav}`. All JSX/memo bodies moved verbatim — zero visual change (verified by screenshot).
- New `features/calendar/useCalendarData` hook owns every derived map (schedule, logs, stats, selected-day) with unchanged memo dependencies.
- Added a global ErrorBoundary (no more white-screen on runtime errors) and `MotionConfig reducedMotion="user"` so framer-motion finally honors OS reduced-motion.
- Code splitting: LearnMorePage, OnboardingFlow, and the recharts trend chart are lazy; vendor chunks for firebase/framer-motion/recharts. Eager JS payload drops from a single 1,227 kB bundle to 944 kB across cacheable chunks (recharts' 326 kB now loads only when the dashboard shows).

## 2026-07-23 — v2 Phase 4: one design system
- Rewrote `src/index.css` as the single stylesheet (637 → ~210 lines) executing the MASTER.md identity: OLED `#05070B` background, amber `#F97316` primary, cyan `#22D3EE` secondary, one glass recipe, one static ambient vignette (animated aurora/mesh/blob layers deleted). Deleted `src/styles/` (design-system.css, epic-ui.css, epic-colors.css) and organic-shapes/page-transition components.
- Typography per MASTER.md: Barlow Condensed (display) + Barlow (body), self-hosted via @fontsource (removes render-blocking Google Fonts import of 3 unused families).
- Swept ~70 hardcoded hex values in components to semantic tokens; fixed the orange-buttons-with-teal-glow copy-paste bugs and warm+cool gradient mixes in dialog headers; harmonized protocol layer themes (amber→#F97316, cyan→#22D3EE, softer unified glows). All 10 stored themeKeys keep working.
- Motion discipline: removed 42-cell staggered mount + hover-scale animations from calendar cells, hover-scale wrappers on buttons, and layout-shifting hover-lift translate; kept month-slide, dialog transitions, and tap feedback. `color-scheme: dark` fixes the invisible native date-picker icon.
- Rebuilt the landing page calm: static hero, real feature cards, no purple blobs or fake stats. Added safe-area utilities, theme-color meta, viewport-fit=cover.
- CSS bundle 71.9 → 60.7 kB; duplicate/contradictory class definitions gone.

## 2026-07-23 — v2 Phase 5: mobile-first UX
- **Responsive calendar cells**: phones show day number + color dots + logged check (legible at 375px); tablets add status pills, dose, and layer bars; desktop adds the protocol name. New "compact" density setting forces the minimal look at any width.
- Calendar height is fluid below `lg` (natural rows + page scroll) — no more vh-locked truncation on phones; desktop keeps the full-viewport control-room grid.
- **Day detail bottom sheet** (vaul): tapping a day on phone/tablet opens a thumb-reachable sheet with schedule, logs (edit/trash), and a "Log injection for this day" CTA. The sidebar detail panel is now desktop-only.
- **All three dialogs are bottom sheets on phones** via the revived ResponsiveDialog (centered modals from md up), safe-area padded.
- **Swipe left/right on the calendar changes month** (framer drag, 56px/velocity threshold); chevrons stay for accessibility.
- **Touch targets ≥44px everywhere**: button size variants are touch-first (`h-11` on phones, compact on md+), cycle icon buttons up from 28px, opacity slider now a 44px hit area with a 20px thumb.
- **MobileNav rebuilt**: Today / Cycles / Log (primary FAB) / Settings — every tab works, hidden when signed out, safe-area aware. Sign-out, settings, and JPEG export are finally reachable on phones via the new Settings overlay (desktop gets a header gear icon too).
- JPEG export renders at 2x on phones (3x desktop) to avoid memory spikes; export button hidden on phone month header (lives in Settings).

## 2026-07-23 — v2 Phase 6: settings screen, export, trash manager
- Settings now includes Preferences: active-cycle picker, timezone (with one-tap "use device timezone"), calendar density, and a motion toggle that actually drives framer-motion (`reducedMotion="always"`).
- Data export: full JSON backup + RFC-4180 CSVs (injections with protocol names, cycles with computed mg/injection) via new tested `lib/export.ts`; calendar JPEG export also lives here.
- Trash manager: restore or permanently delete trashed cycles/injections with two-tap confirm; deleting a cycle also batch-deletes its logs (chunked ≤500). Closes the long-open "profile settings UI" and "export history" tasks.

## 2026-07-23 — v2 Phase 7: installable PWA
- vite-plugin-pwa with autoUpdate service worker: full app shell + fonts precached (40 entries), offline cold-start works with the Firestore persistent cache from Phase 2.
- `navigateFallbackDenylist` for `/__/**` so the service worker never swallows Firebase's `/__/auth/*` sign-in handler.
- Manifest (standalone, OLED theme) + generated icon set: 192/512, maskable 512, apple-touch-icon 180 — "Add to Home Screen" now installs a real app icon instead of a screenshot tile.
- iOS meta tags (black-translucent status bar); firebase.json serves the manifest with revalidation + correct content type.

## 2026-07-23 — v2 Phase 8: Level Curve (signature feature)
- New "Estimated T" panel: one-compartment pharmacokinetic model (Bateman function) superposing every logged shot of the active cycle, projected 6 weeks ahead from the schedule, with the theoretical steady-state band shaded. Current level shown as % of steady-state average — never ng/dL.
- Ester picker on cycles (propionate / enanthate / cypionate / undecanoate with published depot half-lives); stored as optional `esterKey` (old protocols default to enanthate — no migration).
- Persistent "not medical advice — rely on bloodwork" disclaimer with an expandable methodology note. 12 new pk tests (superposition, half-life decay, steady-state convergence, ED-vs-weekly flatness).

## 2026-07-23 — v2 Phase 9: docs, optional auto-deploy
- Optional GitHub Actions deploy workflow: pushes to `main` deploy hosting once the `FIREBASE_SERVICE_ACCOUNT_DEEPSHOT` secret exists; skips gracefully until then (deploys stay manual).
- README rewritten for v2 (features, source layout, PK model, deploy + console checklist, roadmap); agent.md design-system notes synced to the single-token reality.

## 2026-07-23 — v2 fix: graceful boot when Firebase config is missing
- Builds without `VITE_FIREBASE_*` env vars (e.g. third-party previews that relied on the previously-committed `.env`) used to throw `auth/invalid-api-key` at module load and render a blank black page. The app now boots through a guarded dynamic import and shows a clear "configuration missing" screen naming the absent variables, with a link to the official app.

## 2026-07-23 — v2 merged + build config for git-based deploys
- v2 merged to main (PR #1).
- Committed `.env.production` (public Firebase web-client config) so git-based builds — Vercel previews/production, CI — work without per-platform env setup. `.env.local` remains untracked for local overrides.

## 2026-01-19
- Rebuilt the left column to house active-cycle metrics and removed the header stat strip to reclaim calendar height.
- Added focus-active toggle plus a horizontal cycle chip row; inactive cycles dim but remain visible.
- Improved calendar readability with larger day/dose text, clearer status chips, and consistent Past labeling for elapsed scheduled days.
- Strengthened active-vs-inactive hierarchy (rails, glows, opacity) and reduced calendar clipping via scrollable main layout.
- Swapped typography to Barlow Condensed/Barlow, refined OLED palette + glass depth, and refreshed protocol theme colors.
- Updated design-system docs to reflect the new palette/typography and calendar overrides.

## 2026-01-15
- Fixed Firebase authDomain configuration to use the Firebase app domain (prevents Google redirect URI mismatch).
- Removed runtime authDomain override in the Firebase client init.
- Marked past scheduled days as "Past" in the calendar and selected-day status.
- Cleared lint errors by refactoring protocol/injection hooks and moving button variants to a shared file.
- Updated mobile login flow to attempt popup first, ensure persistence, and fall back to redirect.
- Added a Cycle Library dialog and surfaced active cycle details in the header.
- Added monthly scheduled/logged day counters to the calendar header.
- Added ability to set the active cycle from the Cycle Library and visually de-emphasized inactive cycles.
- Emphasized active-cycle layers in the calendar with stronger markers and tooltips listing cycle names.
- Adjusted cycle list layout to prevent action buttons from overflowing cards.
- Strengthened active-vs-inactive hierarchy in calendar cells and cycle cards; muted past badges.
- Applied UI/UX Pro Max design system guidance (Fira Code/Sans typography + OLED-style palette tweaks) and improved calendar hierarchy labels.
- Deepened UI/UX Pro Max adoption: OLED dark palette, trust blue/orange accents, stronger active cycle signaling, and refined calendar legend colors.

## 2026-01-03
- Initialized project docs: [agent.md](agent.md), [projectrules.md](projectrules.md), [readme.md](readme.md), [taskslist.md](taskslist.md), [changelog.md](changelog.md).
- Scaffolded Vite app, Tailwind + shadcn/ui setup, Firebase config stub, and initial dashboard/calendar wireframe.
- Wired Firebase Auth + Firestore reads/writes, added log/protocol dialogs, schedule generation, and Firebase Hosting/rules config.
- Renamed the app to DeepShot in the UI and docs.
- Deployed Firestore rules and Hosting for the DeepShot project.
- Documented `updatedAt` fields in the Firestore schema.
- Initialized a git repository and pushed a private GitHub repo `DeepShot`.

## 2026-01-04
- Started calendar redesign for a full-screen 7-column grid with header-only controls and larger day cells.
- Audited project files and synced docs for the upcoming full-screen calendar refinement and preset cleanup.
- Rebuilt the calendar into a full-viewport 7x6 grid with header-only controls, legend, and selected-day summary.
- Updated protocol presets to ED/EOD/E2D/E3D with distinct selection state and refreshed dialog styling.
- Swapped typography to Space Grotesk and replaced the neon palette with an amber + sky theme.
- Added a doseMg fallback for legacy injection logs without stored totals.
- Reworked the UI into a cycle management dashboard with a layered, theme-aware calendar and soft-delete trash restore.
- Recreated agent notes to align with `~/Projects/agent-scripts/AGENTS.MD`.
- Created new Firebase project `deepshot`, provisioned Firestore, and deployed Hosting to https://deepshot.web.app.
- Added high-resolution JPEG export for the calendar grid.
- Audited the current UI and documented the next design pass for a bolder, calendar-first, branded experience.

## 2026-01-05
- Integrated the DeepShot icon into the favicon and primary branding surfaces.
- Rebalanced the layout to emphasize the calendar with larger day cells, clearer status cues, and a metric strip in the header.
- Enhanced cycle list visuals with stronger hierarchy, dose details, and active-state styling.
- Refined the global background and glass surfaces for deeper contrast.
- Added mobile-safe auth flow with redirect fallback and clearer sign-in error messaging.
- Forced auth persistence to keep mobile sessions from bouncing back to login.
- Ensured auth persistence resolves before redirect or popup sign-in completes.
- Waited for redirect results before clearing auth loading state.
- Prevented redirect users from being overwritten by the initial null auth state.
- Re-initialized Firebase Auth with explicit persistence fallbacks for mobile Safari.
- Aligned authDomain to the runtime hosting domain and disabled index.html caching.
