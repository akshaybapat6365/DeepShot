# DeepShot

DeepShot is a web app to track testosterone (TRT) injections, calculate dosage, and show upcoming injection dates on a calendar with history preserved across protocols.

## Stack
- React + TypeScript + Vite (SPA)
- Tailwind CSS + shadcn/ui (dark mode default)
- Firebase Hosting, Firebase Authentication, Cloud Firestore
- Calendar: custom month grid with multi-cycle layers

## Core calculations
- mg_per_injection = dose_ml * concentration_mg_per_ml
- mg_per_week = mg_per_injection * (7 / protocol_interval_days)

## Firestore schema
- users/{uid}
  - createdAt
  - updatedAt
  - settings: { timezone, defaultProtocol }
- users/{uid}/protocols/{protocolId}
  - name
  - startDate
  - endDate | null
  - intervalDays
  - concentrationMgPerMl
  - doseMl
  - isActive
  - themeKey
  - isTrashed
  - trashedAt
  - notes
  - createdAt
  - updatedAt
- users/{uid}/injections/{injectionId}
  - protocolId
  - date (Timestamp)
  - doseMl
  - concentrationMgPerMl
  - doseMg (computed and stored)
  - isTrashed
  - trashedAt
  - notes
  - createdAt
  - updatedAt

## UI expectations
- Cycle management dashboard sits beside a live calendar for realtime feedback.
- Calendar shows multi-cycle layers with color themes, logged shots, and upcoming schedule.
- Each day cell shows date, dose (when scheduled or logged), and a status indicator.
- Calendar is the primary visual focus with large, readable cells and bold contrast.
- Protocol creation supports ED, EOD, E2D, E3D, custom intervals, and optional end dates.
- Deletions are soft (trash + restore).
- Calendar export to high-resolution JPEG (calendar grid only).

## Local development
```bash
npm install
npm run dev
```

## Environment variables
Create a `.env.local` with:
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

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

## Deploy (Firebase Hosting)
```bash
npm run build
firebase deploy --only firestore:rules
firebase deploy --only hosting
```
Current hosting URL: https://deepshot.web.app

## Documentation loop
- ⛔ **MANDATORY**: [AGENT_ENFORCEMENT.md](AGENT_ENFORCEMENT.md) — Agent compliance protocol
- Project rules: [projectrules.md](projectrules.md)
- Agent notes: [agent.md](agent.md)
- Active tasks: [taskslist.md](taskslist.md)
- Changelog: [changelog.md](changelog.md)
