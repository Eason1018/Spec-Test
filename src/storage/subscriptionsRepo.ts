import { db } from './db';
import type { Subscription as DBSubscription } from './db';
import type { Subscription, SubscriptionFormData } from '@/models/types';
import { getNowISO } from '@/utils/dates';
import { sanitizeReminderDays } from '@/utils/validation';
import { syncReminderSchedule, clearReminders } from '@/services/reminders';

/**
 * Create a new subscription
 */
export async function createSubscription(data: SubscriptionFormData): Promise<Subscription> {
  const now = getNowISO();
  const id = crypto.randomUUID();

  const subscription: DBSubscription = {
    id,
    name: data.name.trim(),
    category: data.category?.trim() || undefined,
    price: parseFloat(data.price),
    currency: data.currency,
    billingCycle: data.billingCycle,
    nextChargeDate: data.nextChargeDate,
    trialEndDate: data.trialEndDate || undefined,
    reminderDays: sanitizeReminderDays(data.reminderDays),
    status: data.status,
    notes: data.notes?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  await db.subscriptions.add(subscription);

  // Sync reminder schedule
  await syncReminderSchedule(subscription as Subscription);

  return subscription as Subscription;
}

/**
 * Update an existing subscription
 */
export async function updateSubscription(
  id: string,
  data: SubscriptionFormData
): Promise<Subscription> {
  const existing = await db.subscriptions.get(id);

  if (!existing) {
    throw new Error(`Subscription with id ${id} not found`);
  }

  const updated: DBSubscription = {
    ...existing,
    name: data.name.trim(),
    category: data.category?.trim() || undefined,
    price: parseFloat(data.price),
    currency: data.currency,
    billingCycle: data.billingCycle,
    nextChargeDate: data.nextChargeDate,
    trialEndDate: data.trialEndDate || undefined,
    reminderDays: sanitizeReminderDays(data.reminderDays),
    status: data.status,
    notes: data.notes?.trim() || undefined,
    updatedAt: getNowISO(),
  };

  await db.subscriptions.put(updated);

  // Sync reminder schedule
  await syncReminderSchedule(updated as Subscription);

  return updated as Subscription;
}

/**
 * Get a subscription by ID
 */
export async function getSubscription(id: string): Promise<Subscription | null> {
  const subscription = await db.subscriptions.get(id);
  return subscription ? (subscription as Subscription) : null;
}

/**
 * Get all subscriptions
 */
export async function getAllSubscriptions(): Promise<Subscription[]> {
  const subscriptions = await db.subscriptions.toArray();
  return subscriptions as Subscription[];
}

/**
 * Delete a subscription (soft delete by changing status to Canceled)
 */
export async function cancelSubscription(id: string): Promise<Subscription> {
  const existing = await db.subscriptions.get(id);

  if (!existing) {
    throw new Error(`Subscription with id ${id} not found`);
  }

  const updated: DBSubscription = {
    ...existing,
    status: 'Canceled',
    updatedAt: getNowISO(),
  };

  await db.subscriptions.put(updated);

  // Clear reminders for canceled subscription
  await clearReminders(id);

  return updated as Subscription;
}

/**
 * Reactivate a canceled subscription
 */
export async function reactivateSubscription(id: string): Promise<Subscription> {
  const existing = await db.subscriptions.get(id);

  if (!existing) {
    throw new Error(`Subscription with id ${id} not found`);
  }

  if (existing.status !== 'Canceled') {
    throw new Error('Only canceled subscriptions can be reactivated');
  }

  const updated: DBSubscription = {
    ...existing,
    status: 'Active',
    updatedAt: getNowISO(),
  };

  await db.subscriptions.put(updated);

  // Sync reminder schedule
  await syncReminderSchedule(updated as Subscription);

  return updated as Subscription;
}

/**
 * Hard delete a subscription (remove from database)
 */
export async function deleteSubscription(id: string): Promise<void> {
  await db.subscriptions.delete(id);
  await clearReminders(id);
}
