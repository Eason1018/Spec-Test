# Implementation Plan: Trial & Subscription Guardian

**Branch**: `001-subscription-guardian` | **Date**: January 20, 2026 | **Spec**: [specs/001-subscription-guardian/spec.md](specs/001-subscription-guardian/spec.md)
**Input**: Feature specification from /specs/001-subscription-guardian/spec.md

**Note**: This plan is filled via /speckit.plan per template workflow.

## Summary

- Deliver a calm, mobile-friendly PWA that tracks subscriptions and trials without bank connections, grouping upcoming charges (Next 7 days, This month), surfacing monthly totals, and alerting on trial endings.
- Use a local-first web stack (TypeScript + React + Vite) with IndexedDB (Dexie) for persistence, Notifications API + service worker checks for reminders, and clear list/detail workflows including charge history and cancellation checklist.
- Testing via Vitest + React Testing Library and Playwright for critical flows; data modeled around Subscription, ReminderSchedule, ChargeHistoryEntry, and CancellationTask.

## Technical Context

**Language/Version**: TypeScript 5.x, React 18.x, Node.js 20.x (tooling)  
**Primary Dependencies**: Vite, React Router, Dexie (IndexedDB), date-fns, Testing Library, Playwright; optional Tailwind CSS for calm UI  
**Storage**: IndexedDB via Dexie for subscriptions, reminders, charge history, and checklist state; localStorage for lightweight user prefs (theme, time-window defaults)  
**Testing**: Vitest + React Testing Library for unit/component; Playwright for list/detail/reminder scenarios; Mock Service Worker for future API seams  
**Target Platform**: Installable PWA focused on mobile web (portrait-first) with desktop support  
**Project Type**: Single web app (frontend-only, local-first) with service worker support  
**Performance Goals**: Home view renders grouped charges and monthly total under 2s for 50 subscriptions; list search/filter/sort responses under 1s for 100 items  
**Constraints**: Offline-capable; reminders use in-app alerts and Notification API without external SMS/email; accurate local-time handling  
**Scale/Scope**: Designed for ~100 subscriptions per user with modest charge histories per item

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Constitution file currently lacks defined principles. Gate status: PASS by absence of constraints; adopting default guardrails (test-first, documentation for new files, PWA offline capability) to be enforced in plan.

## Project Structure

### Documentation (this feature)

```text
specs/001-subscription-guardian/
├── plan.md          # This file
├── research.md      # Phase 0 output
├── data-model.md    # Phase 1 output
├── quickstart.md    # Phase 1 output
├── contracts/       # Phase 1 output
└── tasks.md         # Phase 2 output (not created here)
```

### Source Code (repository root)

```text
src/
├── components/          # UI atoms/molecules (cards, lists, empty states)
├── pages/               # Home, Subscriptions list, Subscription detail
├── state/               # Local state hooks, stores, query helpers
├── storage/             # Dexie schema, migrations, repository functions
├── services/            # Reminder scheduler, notification helpers, grouping logic
├── hooks/               # Reusable UI/data hooks
├── utils/               # Date/time, currency formatting, validators
└── sw/                  # Service worker and notification registration

tests/
├── unit/                # Pure functions, reducers, utils
├── component/           # UI components with Testing Library
└── e2e/                 # Playwright flows (add/edit/cancel, reminders, sorting)
```

**Structure Decision**: Single PWA project under src with IndexedDB persistence; no backend folder needed for this feature. Tests mirror src domains for clarity.

## Complexity Tracking

No constitution violations identified; table not required.
