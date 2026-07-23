# DeepShot

DeepShot is an installable web app (PWA) for tracking testosterone (TRT)
injections: layered multi-cycle calendar, dosage math, estimated level curve,
and history preserved across protocols. Live at https://deepshot.web.app.

## Features
- **Layered cycle calendar** — every protocol on one month grid with per-cycle
  color, visibility, and opacity controls; swipe to change months on touch.
- **Persistent preferences** — focus mode, layer visibility/opacity, density,
  and motion settings sync to Firestore (with localStorage hydration) and
  survive sessions and devices.
- **Estimated T level curve** — one-compartment PK model over logged shots
  with a 6-week projection and steady-state band. Relative units only, with a
  permanent "not medical advice" disclaimer.
- **Mobile-first** — bottom sheets, ≥44px touch targets, safe-area support,
  responsive calendar densities, installable with offline support.
- **Data ownership** — JSON backup + CSV export, soft-delete trash with
  restore and permanent delete.

## Stack
- React 19 + TypeScript + Vite 7 (SPA, code-split, vite-plugin-pwa)
- Tailwind CSS + shadcn/ui primitives + framer-motion + vaul + recharts
- Firebase: Hosting, Google Auth, Cloud Firestore (persistent local cache)
- Barlow / Barlow Condensed via @fontsource (self-hosted)
- vitest + testing-library; GitHub Actions CI

## Source layout
```
src/
├── app/            App shell, providers, ErrorBoundary
├── components/     layout/ (AppShell, Header, MobileNav) + ui/ primitives
├── features/       calendar/ cycles/ log/ stats/ levels/ settings/
│                   landing/ onboarding/ learn/
├── hooks/          useAuth, useProtocols, useInjections, useSettings
└── lib/            firebase, firestore, auth, schedule, pk, settings,
                    export, format, protocolThemes (all pure libs tested)
```

## Core calculations
- mg_per_injection = dose_ml × concentration_mg_per_ml
- mg_per_week = mg_per_injection × (7 / protocol_interval_days)
- Fractional intervals are exact: E3.5D alternates 3/4 days (Mon/Thu).
- Level curve: Bateman function per shot, superposed; normalized to the
  protocol's theoretical steady-state average (see `src/lib/pk.ts`).

## Firestore schema
- users/{uid}
  - createdAt, updatedAt
  - settings: { version, timezone, defaultProtocol, focusActiveCycle,
    hiddenProtocolIds, protocolOpacities, calendarDensity, motion,
    onboardingComplete }
- users/{uid}/protocols/{protocolId}
  - name, startDate, endDate|null, intervalDays, concentrationMgPerMl,
    doseMl, isActive, themeKey, esterKey, isTrashed, trashedAt, notes,
    createdAt, updatedAt
- users/{uid}/injections/{injectionId}
  - protocolId, date, doseMl, concentrationMgPerMl, doseMg, isTrashed,
    trashedAt, notes, createdAt, updatedAt

## Local development
```bash
npm install
npm run dev        # dev server
npm test           # vitest suite
npm run lint       # eslint
npm run build      # tsc + production build (+ service worker)
```

## Environment variables
Production builds read the committed `.env.production` — Firebase *web
client* config is public by design (it ships inside every JS bundle;
security is Firestore rules + Auth, not these IDs), and committing it lets
Vercel/CI builds work with zero platform setup. For a fork, replace those
values with your own project's config (template in `.env.example`). Use an
untracked `.env.local` for local development overrides; never commit `.env`.

## Firebase setup
- Create a Firebase project and a Web App to obtain config values.
- Enable Google sign-in in Firebase Authentication.
- Create a Firestore database (production mode) and deploy the rules in `firestore.rules`.
- Update `.firebaserc` with your project ID.

### Auth domain (important)
`VITE_FIREBASE_AUTH_DOMAIN` must be the domain the app is served from
(`deepshot.web.app`), NOT the default `<project>.firebaseapp.com`. Firebase
Hosting serves the `/__/auth/*` handlers on every hosting domain, which keeps
the sign-in redirect same-origin — mobile Safari/Chrome storage partitioning
silently drops cross-origin redirect sessions otherwise.

One-time console checklist before deploying an authDomain change:
1. Firebase console → Authentication → Settings → Authorized domains:
   confirm `deepshot.web.app` is listed (keep `deepshot.firebaseapp.com` too).
2. Google Cloud console → APIs & Services → Credentials → the auto-created
   OAuth 2.0 Web client → add `https://deepshot.web.app` to Authorized
   JavaScript origins and `https://deepshot.web.app/__/auth/handler` to
   Authorized redirect URIs.

## Deploy
Manual (default):
```bash
npm run build
firebase deploy --only firestore:rules
firebase deploy --only hosting
```
Automatic (optional): `.github/workflows/deploy.yml` deploys hosting on every
push to `main` once the `FIREBASE_SERVICE_ACCOUNT_DEEPSHOT` secret exists
(create it with `firebase init hosting:github`). Until then the job skips
gracefully.

Post-deploy smoke check: desktop popup sign-in, phone sign-in →
force-quit → reopen still signed in, settings toggle → reload persists,
service worker updated (DevTools → Application).

## Roadmap (not yet built)
- Push reminders for upcoming shots (FCM + scheduled Cloud Function; needs
  Blaze plan; tokens under `users/{uid}/fcmTokens`).
- Injection-site rotation tracker (body map + next-site suggestion).
- Bloodwork log and trends (Total T, E2, hematocrit…).
- CSV import of history; level-curve "what-if" preview when editing a cycle.

## Documentation loop
- ⛔ **MANDATORY**: [AGENT_ENFORCEMENT.md](AGENT_ENFORCEMENT.md) — Agent compliance protocol
- Project rules: [projectrules.md](projectrules.md)
- Agent notes: [agent.md](agent.md)
- Active tasks: [taskslist.md](taskslist.md)
- Changelog: [changelog.md](changelog.md)
