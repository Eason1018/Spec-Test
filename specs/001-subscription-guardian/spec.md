# Feature Specification: Trial & Subscription Guardian

**Feature Branch**: `001-subscription-guardian`  
**Created**: January 20, 2026  
**Status**: Draft  
**Input**: User description: "Build an application called \"Trial & Subscription Guardian\" that helps users track subscriptions and free trials without connecting to a bank account. The main page shows upcoming charges grouped by date (e.g., \"Next 7 days\" and \"This month\"), plus a monthly total and alerts for trials ending soon. Users can add, edit, and mark subscriptions as canceled. Each subscription includes: name, category, price, billing cycle (monthly/yearly), next charge date, optional trial end date, reminder days (e.g., 3/7/14), status (Trial/Active/Canceled), and notes. Provide a subscriptions list with search, filters (Trial/Active/Canceled), and sorting (next charge, highest cost). Each subscription has a detail page with a simple charge history list and a \"Cancellation Plan\" checklist the user can tick off. The UI should be calm, mobile-friendly, and include good empty states."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See upcoming costs at a glance (Priority: P1)

Users open the home page to view upcoming charges grouped by time windows (Next 7 days, This month), see the monthly total, and spot alerts for trials ending soon so they can avoid unwanted renewals.

**Why this priority**: Preventing surprise charges is the core value; without this view the app does not deliver its promise.

**Independent Test**: Populate accounts with varied future dates and trials; opening the home screen alone should show grouped charges, totals, and trial alerts without needing any other flows.

**Acceptance Scenarios**:

1. **Given** subscriptions with future charges in the next week and later in the month, **When** the user opens the home page, **Then** charges appear in groups labeled Next 7 days and This month with a visible monthly total.
2. **Given** a subscription with a trial ending within a configured reminder window, **When** the user opens the home page, **Then** a clear alert indicates the trial end date and urgency.

---

### User Story 2 - Manage subscriptions manually (Priority: P2)

Users add a subscription with all required details, edit it later, or mark it as canceled while keeping its history and reminders in sync with the status.

**Why this priority**: Manual management is necessary because the app does not connect to bank accounts; accurate data entry drives trustworthy reminders.

**Independent Test**: Start from an empty state, add a subscription, edit its fields, and mark it canceled while confirming reminders and next charges update appropriately without using other features.

**Acceptance Scenarios**:

1. **Given** an empty subscription list, **When** the user adds a subscription with name, category, price, billing cycle, next charge date, reminder days, and optional trial end date, **Then** the subscription saves and appears with status set (Trial or Active) and a next charge date.
2. **Given** an existing subscription, **When** the user marks it as Canceled, **Then** the status updates, future reminders stop, and the item remains visible with its past details.

---

### User Story 3 - Explore and act from lists and details (Priority: P3)

Users search, filter, and sort subscriptions, open a detail page to review a simple charge history, and tick through a Cancellation Plan checklist.

**Why this priority**: Discoverability and guided cancellation reduce churn and frustration; the detail page is where users verify charges and finish tasks.

**Independent Test**: With multiple subscriptions in different statuses and prices, verify that search/filter/sort reshapes the list and that opening any item shows history and an interactive checklist without needing home totals.

**Acceptance Scenarios**:

1. **Given** subscriptions across Trial, Active, and Canceled states, **When** the user applies a status filter or sorting by next charge or highest cost, **Then** the list updates accordingly and shows an empty-state message if no results match.
2. **Given** a subscription with past charges and a defined Cancellation Plan, **When** the user opens its detail page, **Then** the charge history list is visible and checklist items can be marked complete and remain persisted.

### Edge Cases

- No subscriptions exist: show a calm empty state with guidance to add the first subscription.
- All subscriptions are canceled or filtered out: show an empty state and offer to clear filters or add new.
- Next charge date is in the past or today: display clearly and include it in the nearest time window.
- Trial end date occurs before the next charge date: alert the user and prioritize the earlier trial reminder.
- Reminder days overlap or exceed the time to the next charge/trial end: deduplicate reminders and clamp to the earliest possible notice.
- Multiple charges on the same date: aggregate them in the same group while preserving individual detail view entries.
- Price is zero (free trial) or unknown: allow saving and flag amounts as estimated/zero in lists and totals.
- Cancellation occurs before first charge: status becomes Canceled, no future reminders, and zero charge history entries remain allowed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present a home view that groups upcoming charges into at least Next 7 days and This month and shows a monthly total.
- **FR-002**: System MUST surface trial-ending alerts when a trial end date falls within any configured reminder window for that subscription.
- **FR-003**: System MUST allow users to create a subscription with: name, category, price, billing cycle (monthly or yearly), next charge date, optional trial end date, reminder days (one or many), status (Trial/Active/Canceled), and notes.
- **FR-004**: System MUST allow users to edit any subscription field and persist updates immediately.
- **FR-005**: System MUST allow users to mark a subscription as Canceled, retain its history, and stop generating future reminders or upcoming charges for it.
- **FR-006**: System MUST provide a subscriptions list that supports search by name/notes, filtering by status (Trial/Active/Canceled), and sorting by next charge date or highest cost.
- **FR-007**: System MUST provide a subscription detail view showing key fields, a simple charge history list, and an interactive Cancellation Plan checklist that retains completion state.
- **FR-008**: System MUST allow users to record or adjust charge history entries manually and display them in chronological order on the detail page.
- **FR-009**: System MUST deliver reminder notifications or in-app alerts based on configured reminder days ahead of both next charge dates and trial end dates, with clear messaging when a reminder is triggered.
- **FR-010**: System MUST display calm, mobile-friendly layouts with responsive sizing and distinct empty states for home, list, and filtered views.

### Key Entities *(include if feature involves data)*

- **Subscription**: Represents a service being tracked; attributes include name, category, price, billing cycle, next charge date, optional trial end date, reminder days collection, status, notes, and timestamps.
- **ChargeHistoryEntry**: A recorded charge instance tied to a subscription; attributes include charge date, amount, description/notes, and linkage to the parent subscription.
- **ReminderSchedule**: Configuration per subscription listing reminder offsets (days before next charge and/or trial end) and the last sent status for each reminder.
- **CancellationTask**: Checklist items associated with a subscription's cancellation plan; attributes include task label, completion state, and last updated timestamp.

### Assumptions & Dependencies

- Users enter and maintain subscription data manually; no bank or email scraping is performed.
- Reminders are delivered through in-app alerts or standard notification channels available to the product; no SMS or external billing system integration is required.
- Time calculations use the user's selected local time zone for charge grouping and reminder timing.
- Mobile-friendly layouts target common phone screen sizes in portrait orientation as the primary experience.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 80% of new users can add their first subscription with required fields in under 2 minutes without assistance.
- **SC-002**: Home view displays grouped upcoming charges and monthly total within 2 seconds for accounts containing 50 subscriptions.
- **SC-003**: 90% of configured reminders fire at the intended lead time within a tolerance of plus/minus 1 hour for both charge and trial end events.
- **SC-004**: Search, filter, and sort return accurate results within 1 second for lists of up to 100 subscriptions, with zero incorrect inclusions under status filters.
- **SC-005**: In usability tests, at least 85% of users can complete all items in a Cancellation Plan checklist without guidance, and report clarity of the flow at 4/5 or higher.
