# Research Findings — Trial & Subscription Guardian

## Decisions, Rationales, Alternatives

1. **Platform & Architecture**  
   Decision: Deliver as an installable PWA (React + TypeScript via Vite) with offline-first behavior and no backend dependency.  
   Rationale: Requirements forbid bank connections and target mobile-friendly UI; a PWA meets portability, offline use, and quick iteration while keeping data local.  
   Alternatives considered: Native mobile (higher cost, store distribution); SPA + server API (unnecessary complexity for single-user local data); desktop-electron (heavier footprint).

2. **Persistence Strategy**  
   Decision: Use IndexedDB via Dexie for subscriptions, reminders, charge history, and checklist items; localStorage only for lightweight UI prefs.  
   Rationale: Supports structured data, querying, and small scale (~100 subscriptions) with offline resilience; Dexie simplifies schema/migrations.  
   Alternatives considered: LocalStorage-only (insufficient for relational data); remote DB/API (adds infra and violates local-first goal).

3. **Reminder Delivery**  
   Decision: Use in-app alerts plus Notification API with service worker checks; evaluate Periodic Background Sync when available, otherwise trigger checks on app open/visibility change and at service worker wake events.  
   Rationale: No server push/SMS allowed; browser notifications + local schedule cover charge/trial reminders with acceptable tolerance.  
   Alternatives considered: Push notifications via backend (adds infra, conflicts with no external comms); email/SMS (out of scope); alarms via OS calendars (requires deeper platform integration).

4. **Time & Grouping Rules**  
   Decision: Store dates as ISO strings in local time context; use date-fns for grouping into Next 7 days / This month and for reminder offsets; clamp past-due charges into nearest window.  
   Rationale: User-facing times must align with local perception; date-fns is lightweight and tree-shakable.  
   Alternatives considered: Luxon/Temporal (heavier); UTC-only storage (creates mismatch with user expectations without backend normalization).

5. **State & Testing Approach**  
   Decision: Keep state local via hooks + derived selectors over Dexie repositories; use Vitest + Testing Library for components and Playwright for end-to-end flows (add/edit/cancel, reminders, sorting/filtering).  
   Rationale: Avoid over-engineering; testing stack matches chosen tooling and covers critical journeys.  
   Alternatives considered: Redux/Zustand (unneeded for current scope); Cypress (parallel option but Playwright better for PWA install + notification prompts).

6. **Charge History Handling**  
   Decision: Allow manual entry/edit of charge history per subscription; sort descending in detail view while preserving chronological storage; support zero-cost trial entries.  
   Rationale: No bank feeds; manual control is sufficient and aligns with requirements.  
   Alternatives considered: Automatic imports (blocked by requirement); external CSV import (can be future enhancement, not required now).
