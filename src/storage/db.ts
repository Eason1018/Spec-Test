import Dexie from 'dexie';
import type { Table } from 'dexie';

// Database schema types
export interface Subscription {
  id: string;
  name: string;
  category?: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly';
  nextChargeDate: string; // ISO date string
  trialEndDate?: string; // ISO date string
  reminderDays: number[];
  status: 'Trial' | 'Active' | 'Canceled';
  notes?: string;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

export interface ReminderSchedule {
  subscriptionId: string; // Primary/Foreign key
  chargeReminderDays: number[];
  trialReminderDays: number[];
  lastChargeRemindersSent: Record<number, string>; // offset -> ISO datetime
  lastTrialRemindersSent: Record<number, string>; // offset -> ISO datetime
  timezone: string; // IANA zone string
  nextChargeDateSnapshot?: string; // ISO date string
  nextTrialDateSnapshot?: string; // ISO date string
  updatedAt: string; // ISO datetime string
}

export interface ChargeHistoryEntry {
  id: string;
  subscriptionId: string;
  chargeDate: string; // ISO date string
  amount: number;
  description?: string;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

export interface CancellationTask {
  id: string;
  subscriptionId: string;
  label: string;
  isComplete: boolean;
  completedAt?: string; // ISO datetime string, nullable
  updatedAt: string; // ISO datetime string
}

// Dexie database class
export class SubscriptionGuardianDB extends Dexie {
  subscriptions!: Table<Subscription, string>;
  reminders!: Table<ReminderSchedule, string>;
  charges!: Table<ChargeHistoryEntry, string>;
  tasks!: Table<CancellationTask, string>;

  constructor() {
    super('SubscriptionGuardianDB');

    this.version(1).stores({
      subscriptions: 'id, name, status, nextChargeDate, trialEndDate, category, [status+nextChargeDate]',
      reminders: 'subscriptionId',
      charges: 'id, subscriptionId, chargeDate, [subscriptionId+chargeDate]',
      tasks: 'id, subscriptionId, isComplete, [subscriptionId+isComplete]',
    });
  }
}

// Export singleton instance
export const db = new SubscriptionGuardianDB();
