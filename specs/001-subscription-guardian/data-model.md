# Data Model — Trial & Subscription Guardian

## Entities

### Subscription
- **id**: UUID (primary key)
- **name**: string (1-120 chars, required)
- **category**: string (0-60 chars, optional)
- **price**: decimal(12,2) >= 0 (required; zero allowed for trials)
- **currency**: ISO 4217 code, default "USD"
- **billingCycle**: enum {monthly, yearly} (required)
- **nextChargeDate**: date (required; must be today or future; past dates auto-flag)
- **trialEndDate**: date (optional; if present must be >= today; may precede nextChargeDate but triggers trial alert priority)
- **reminderDays**: array<int> (allowed values 0–30; duplicates removed; applies to nextChargeDate and trialEndDate)
- **status**: enum {Trial, Active, Canceled} (required)
- **notes**: string (optional, 0–500 chars)
- **createdAt / updatedAt**: datetime

Derived/behavioral:
- If status = Canceled, no future reminders or upcoming charges; history remains visible.
- Trial status auto-switches to Active when trialEndDate passes unless manually set to Canceled.
- Monthly total includes subscriptions with status Trial or Active; excludes Canceled.

Relationships:
- 1:N with ChargeHistoryEntry (subscriptionId)
- 1:N with CancellationTask (subscriptionId)
- 1:1 with ReminderSchedule (subscriptionId)

### ReminderSchedule
- **subscriptionId**: UUID (primary/foreign key to Subscription)
- **chargeReminderDays**: array<int> (default mirrors Subscription.reminderDays)
- **trialReminderDays**: array<int> (default mirrors Subscription.reminderDays)
- **lastChargeRemindersSent**: map<int, datetime> keyed by offset days
- **lastTrialRemindersSent**: map<int, datetime> keyed by offset days
- **timezone**: IANA zone string (default device zone)
- **nextChargeDateSnapshot / nextTrialDateSnapshot**: date cached at last evaluation
- **updatedAt**: datetime

Behavior:
- Reminders evaluate against snapshots; re-sync when subscription nextChargeDate or trialEndDate changes.
- De-duplicate reminders when charge and trial offsets collide (send earliest, mark both satisfied if within same day).

### ChargeHistoryEntry
- **id**: UUID (primary key)
- **subscriptionId**: UUID (foreign key to Subscription)
- **chargeDate**: date (required; cannot exceed today by default, but allow future-dated planned charges when status Trial/Active)
- **amount**: decimal(12,2) >= 0 (zero allowed for free trials)
- **description**: string (0-200 chars, optional)
- **createdAt / updatedAt**: datetime

Behavior:
- Sorted descending in UI; stored with full timestamp for deterministic ordering.
- First charge can be absent; list may be empty for canceled-before-first-charge.

### CancellationTask
- **id**: UUID (primary key)
- **subscriptionId**: UUID (foreign key to Subscription)
- **label**: string (1-120 chars)
- **isComplete**: boolean (default false)
- **completedAt**: datetime (nullable; set when isComplete flips true)
- **updatedAt**: datetime

Behavior:
- Checklist persists per subscription; completions remain after status becomes Canceled.

## Validation Rules
- Price and amount must be numeric and finite; empty string invalid.
- reminderDays must be unique, sorted ascending; values beyond available lead time are clamped to earliest valid day.
- nextChargeDate must be on or after today; if earlier, system flags as overdue and groups into nearest window.
- trialEndDate must not be before createdAt; if earlier than nextChargeDate, trial reminder priority applies.
- Canceled status blocks edits to reminderDays and nextChargeDate unless reactivated; charge history remains editable.
- Category is optional and free-form; consider tagging for filters but no strict taxonomy enforced.

## State Transitions
- Trial → Active when trialEndDate passes and status not Canceled.
- Any → Canceled via explicit user action; reminders halt; status can be reactivated to Active with new nextChargeDate.
- Canceled → Active requires nextChargeDate reset and optional new reminderDays.

## Derived Views
- Upcoming groups: Next 7 days, This month (remaining days), Later (optional if future scope). Past-due items included in Next 7 days with flag.
- Monthly total: sum of price for subscriptions in Trial or Active with nextChargeDate in current month.
- Alerts: trial ending soon when trialEndDate within any reminderDays window; charge alerts when nextChargeDate within reminderDays.
