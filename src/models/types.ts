// Domain types (extends database schema with computed/derived fields)

export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'Trial' | 'Active' | 'Canceled';

export interface Subscription {
  id: string;
  name: string;
  category?: string;
  price: number;
  currency: string;
  billingCycle: BillingCycle;
  nextChargeDate: string; // ISO date
  trialEndDate?: string; // ISO date
  reminderDays: number[];
  status: SubscriptionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionFormData {
  name: string;
  category?: string;
  price: string; // Form input as string
  currency: string;
  billingCycle: BillingCycle;
  nextChargeDate: string;
  trialEndDate?: string;
  reminderDays: number[];
  status: SubscriptionStatus;
  notes?: string;
}

export interface ChargeHistoryEntry {
  id: string;
  subscriptionId: string;
  chargeDate: string; // ISO date
  amount: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CancellationTask {
  id: string;
  subscriptionId: string;
  label: string;
  isComplete: boolean;
  completedAt?: string;
  updatedAt: string;
}

export interface ReminderSchedule {
  subscriptionId: string;
  chargeReminderDays: number[];
  trialReminderDays: number[];
  lastChargeRemindersSent: Record<number, string>;
  lastTrialRemindersSent: Record<number, string>;
  timezone: string;
  nextChargeDateSnapshot?: string;
  nextTrialDateSnapshot?: string;
  updatedAt: string;
}

// Grouping types for UI
export interface UpcomingCharge {
  subscription: Subscription;
  dueDate: string;
  amount: number;
  daysUntil: number;
}

export interface ChargeGroup {
  label: string;
  charges: UpcomingCharge[];
  total: number;
}

export interface HomeSummary {
  groups: ChargeGroup[];
  monthlyTotal: number;
  trialAlerts: TrialAlert[];
}

export interface TrialAlert {
  subscription: Subscription;
  trialEndDate: string;
  daysRemaining: number;
}

// Filters and sorting
export interface SubscriptionFilters {
  query?: string;
  status?: SubscriptionStatus;
  sort?: 'nextChargeDate' | 'price';
  order?: 'asc' | 'desc';
}

// Validation error types
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
