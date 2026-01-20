# Quickstart — Trial & Subscription Guardian

## Prerequisites
- Node.js 20.x
- npm 10.x (or pnpm/yarn if configured)
- Modern browser with Notification API and service worker support

## Setup
1. Install dependencies
   - `npm install`
2. Run dev server (PWA-friendly host)
   - `npm run dev -- --host`
3. Build for production
   - `npm run build`
4. Preview production build
   - `npm run preview`

## Testing
- Unit/component: `npm run test` (Vitest + Testing Library)
- E2E: `npm run test:e2e` (Playwright for add/edit/cancel, reminders, filters/sorts)

## Feature Notes
- Data stored locally in IndexedDB (Dexie). Clearing site data removes subscriptions; add export/import later if needed.
- Notifications require user permission; reminders fall back to in-app alerts if denied.
- Time windows use the device timezone; ensure device clock accuracy for reminder timing.
- Empty states are first-class: verify home, list, and filtered views when no data matches.
