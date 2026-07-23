# DeepShot - Agent Notes

## Mandatory preflight
- Read `~/Projects/agent-scripts/AGENTS.MD` before anything else (skip if missing).
- Read `AGENT_ENFORCEMENT.md` before any action.

## Summary
- DeepShot = TRT cycle + injection tracking with a bold, layered calendar.
- Core outputs: mg per injection, mg per week, next shot, upcoming schedule.

## Stack
- React + TypeScript + Vite (SPA)
- Tailwind CSS + shadcn/ui, lucide icons, dark mode default
- Firebase Hosting + Auth + Firestore

## UI intent
- Bold, aggressive, high-contrast UI with depth and layered hierarchy.
- Cycle management dashboard + live calendar side-by-side.
- Calendar shows multi-cycle layers, logged shots, scheduled shots, and today.
- Each day cell shows date, dose, status, and layered color bars.
- Calendar is the primary visual focus with large, readable cells.
- DeepShot icon branding should appear in favicon + key UI surfaces.

## Cycle rules
- Multiple cycles visible at once with per-cycle theme colors.
- Cycle start date can be in the past or present.
- Cycle end date is user-defined; schedule stops at end date.
- Restarting creates a new cycle; history remains visible.
- Soft delete only; trash + restore for protocols and injections.

## Firestore schema (extended)
- users/{uid}
  - settings (versioned map — see readme.md; source of truth for preferences)
- users/{uid}/protocols/{protocolId}
  - name, startDate, endDate|null, intervalDays, doseMl, concentrationMgPerMl
  - isActive, themeKey, esterKey, isTrashed, trashedAt, notes, createdAt, updatedAt
- users/{uid}/injections/{injectionId}
  - protocolId, date, doseMl, concentrationMgPerMl, doseMg
  - isTrashed, trashedAt, notes, createdAt, updatedAt

## Design system notes (v2 — single source of truth)
- ONE stylesheet: `src/index.css` tokens executing `design-system/deepshot/MASTER.md`.
- OLED `#05070B` background, amber `#F97316` primary, cyan `#22D3EE` secondary.
- Typography: Barlow Condensed (display) + Barlow (body) via @fontsource.
- One glass recipe (`.glass-panel`), one card recipe (`.card-soft`), shared
  glow token. NO new hardcoded hex in components — use semantic tokens.
- Motion is disciplined: month slide, dialog/sheet transitions, tap feedback
  only. No staggered mounts, no hover-scale, respect reduced motion.
- Mobile-first: ≥44px touch targets, bottom sheets below md, safe areas.

## Documentation loop
- Update `changelog.md` for every material change.
- Keep `taskslist.md`, `readme.md`, `projectrules.md` aligned.
