# Tasks: Trial & Subscription Guardian

**Input**: Design documents from /specs/001-subscription-guardian/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Vite React TypeScript project and scripts in package.json
- [X] T002 Add lint/format tooling configs in .eslintrc.cjs and .prettierrc
- [X] T003 [P] Configure Tailwind calm theme and base styles in tailwind.config.cjs and src/index.css
- [X] T004 [P] Set tsconfig.json paths and vite.config.ts aliases for src/* directories

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [X] T005 Create Dexie database setup and tables (subscriptions, charges, tasks, reminders) in src/storage/db.ts
- [X] T006 [P] Define domain types and validation helpers in src/models/types.ts and src/utils/validation.ts
- [X] T007 [P] Implement date/time utilities for grouping and reminder offsets in src/utils/dates.ts
- [X] T008 Build routing shell and layout (AppShell, routes) in src/pages/AppShell.tsx and src/pages/routes.tsx
- [X] T009 [P] Implement notifications and service worker registration in src/sw/registration.ts and src/services/notifications.ts
- [X] T010 [P] Add testing setup (Vitest + RTL) in tests/vitest.setup.ts and seed sample Smoke.spec.tsx in tests/component/

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - See upcoming costs at a glance (Priority: P1) 🎯 MVP

**Goal**: Home shows grouped upcoming charges (Next 7 days, This month), monthly total, and alerts for trials ending soon.

**Independent Test**: Seed varied subscriptions (trial, active, past-due) and open HomePage; verify groups, totals, and trial alerts without using other flows.

### Tests for User Story 1

- [X] T011 [P] [US1] Unit test grouping and monthly total logic in tests/unit/grouping.test.ts
- [X] T012 [P] [US1] Component test for home alerts and groups in tests/component/HomePage.test.tsx

### Implementation for User Story 1

- [X] T013 [P] [US1] Implement grouping and monthly total service in src/services/grouping.ts
- [X] T014 [P] [US1] Build home data hook selecting upcoming charges and alerts in src/state/useHomeSummary.ts
- [X] T015 [US1] Create HomePage layout with grouped lists and totals in src/pages/HomePage.tsx
- [X] T016 [US1] Add home UI components (UpcomingGroups, AlertBanner) in src/components/home/
- [X] T017 [US1] Wire trial-ending reminder evaluation in src/services/reminders.ts using ReminderSchedule
- [X] T018 [US1] Add navigation entry and route for home in src/pages/routes.tsx and src/components/NavBar.tsx

**Checkpoint**: User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Manage subscriptions manually (Priority: P2)

**Goal**: Users can add, edit, and cancel subscriptions with required fields; reminders and status update correctly.

**Independent Test**: From empty data, add a subscription, edit fields, then cancel it; confirm status flips, reminders stop, and entry remains visible without other flows.

### Tests for User Story 2

- [X] T019 [P] [US2] Component test for subscription form validation in tests/component/SubscriptionForm.test.tsx

### Implementation for User Story 2

- [X] T020 [P] [US2] Implement subscription repository CRUD and reminder sync in src/storage/subscriptionsRepo.ts
- [X] T021 [P] [US2] Build subscription form with validation in src/components/subscriptions/SubscriptionForm.tsx
- [X] T022 [US2] Create add/edit page wiring form state in src/pages/SubscriptionEditPage.tsx
- [X] T023 [US2] Implement status change handling (cancel/reactivate) in src/services/subscriptionStatus.ts
- [X] T024 [US2] Update reminders on save/cancel flows in src/services/reminders.ts
- [X] T025 [US2] Add inline success/error messaging for save/cancel in src/components/common/InlineAlert.tsx

**Checkpoint**: User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Explore and act from lists and details (Priority: P3)

**Goal**: Users search/filter/sort subscriptions, open a detail page, view charge history, and complete a cancellation checklist.

**Independent Test**: With mixed statuses/prices, verify list search/filter/sort changes results and empty states; open any item to view history and persist checklist completion without relying on home totals.

### Tests for User Story 3

- [X] T026 [P] [US3] Component/integration test for search/filter/sort in tests/component/SubscriptionsList.test.tsx
- [X] T027 [P] [US3] E2E test for detail history and checklist persistence in tests/e2e/subscription-detail.spec.ts

### Implementation for User Story 3

- [X] T028 [P] [US3] Implement subscriptions list page with search/filter/sort in src/pages/SubscriptionsPage.tsx
- [X] T029 [P] [US3] Build list item component with status badge and next charge info in src/components/subscriptions/SubscriptionListItem.tsx
- [X] T030 [US3] Implement subscription detail page with history and checklist in src/pages/SubscriptionDetailPage.tsx
- [X] T031 [P] [US3] Add charge history repository and entry form in src/storage/chargesRepo.ts and src/components/subscriptions/ChargeHistoryForm.tsx
- [X] T032 [US3] Add cancellation tasks repository and checklist UI in src/storage/tasksRepo.ts and src/components/subscriptions/CancellationChecklist.tsx
- [X] T033 [US3] Integrate navigation between list and detail (links, params) in src/pages/routes.tsx and src/components/NavBar.tsx

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T034 [P] Apply calm responsive theme and spacing in src/index.css and src/components/common/Theme.css
- [X] T035 [P] Add accessible empty states and illustrations in src/components/common/EmptyState.tsx and wire into pages
- [ ] T036 [P] Optimize performance (memoization, Dexie indexes) in src/storage/db.ts and src/services/grouping.ts
- [ ] T037 [P] Update documentation in specs/001-subscription-guardian/quickstart.md and README.md
- [X] T038 Run full test suite and manual smoke per quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies
- Setup (Phase 1): No dependencies
- Foundational (Phase 2): Depends on Setup; BLOCKS all user stories
- User Stories (Phases 3–5): Depend on Foundational; proceed in priority order P1 → P2 → P3 (or parallel if staffed)
- Polish (Phase 6): Depends on completion of targeted user stories

### User Story Dependencies
- User Story 1 (P1): No other story dependencies once foundational is done
- User Story 2 (P2): Independent of US1, but shares data schema; must not break US1
- User Story 3 (P3): Independent of US1/US2, consumes shared schemas and routing

### Within Each User Story
- Tests (if included) before implementation; ensure they fail first
- Models/repos → services → hooks → UI → navigation
- Story checkpoint before moving to next priority

### Parallel Execution Examples
- US1: T011 and T012 can run in parallel with T013 and T014; UI tasks T015/T016 proceed after data hooks
- US2: T019 can run in parallel with T020/T021; T022+ follows form wiring
- US3: T026/T027 in parallel with T028/T029/T031; T030/T032 follow data wiring; T033 after routes exist

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1 and Phase 2
2. Deliver US1 (Phases 3 tasks) and validate independently via tests and manual seed data
3. Demo/ship MVP before adding other stories

### Incremental Delivery
1. Foundation ready → US1 → validate
2. Add US2 → validate cancellation and reminder sync
3. Add US3 → validate list/search/detail and checklist
4. Polish and performance hardening

### Parallel Team Strategy
- After Phase 2, split: Developer A on US1, Developer B on US2, Developer C on US3
- Rejoin for Phase 6 polish and end-to-end validation

---
