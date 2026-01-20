import { db } from '@/storage/db';
import { shouldRemindToday, getNowISO, getCurrentTimezone } from '@/utils/dates';
import { showReminderNotification } from './notifications';
import type { Subscription } from '@/models/types';

/**
 * Evaluate and send reminders for a subscription
 */
export async function evaluateReminders(subscription: Subscription): Promise<void> {
  // Get or create reminder schedule
  let schedule = await db.reminders.get(subscription.id!);

  if (!schedule) {
    schedule = {
      subscriptionId: subscription.id!,
      chargeReminderDays: subscription.reminderDays,
      trialReminderDays: subscription.reminderDays,
      lastChargeRemindersSent: {},
      lastTrialRemindersSent: {},
      timezone: getCurrentTimezone(),
      nextChargeDateSnapshot: subscription.nextChargeDate,
      nextTrialDateSnapshot: subscription.trialEndDate,
      updatedAt: getNowISO(),
    };
    await db.reminders.put(schedule);
  }

  // Only evaluate reminders for active or trial subscriptions
  if (subscription.status === 'Canceled') {
    return;
  }

  const now = getNowISO();

  // Check charge reminders
  for (const offsetDays of schedule.chargeReminderDays) {
    const lastSent = schedule.lastChargeRemindersSent[offsetDays];

    // Skip if reminder already sent today
    if (lastSent && lastSent.startsWith(now.split('T')[0])) {
      continue;
    }

    // Check if reminder should fire today
    if (shouldRemindToday(subscription.nextChargeDate, offsetDays)) {
      const daysUntil = offsetDays;
      await showReminderNotification(subscription.name, daysUntil, false);

      // Mark reminder as sent
      schedule.lastChargeRemindersSent[offsetDays] = now;
    }
  }

  // Check trial reminders
  if (subscription.status === 'Trial' && subscription.trialEndDate) {
    for (const offsetDays of schedule.trialReminderDays) {
      const lastSent = schedule.lastTrialRemindersSent[offsetDays];

      // Skip if reminder already sent today
      if (lastSent && lastSent.startsWith(now.split('T')[0])) {
        continue;
      }

      // Check if reminder should fire today
      if (shouldRemindToday(subscription.trialEndDate, offsetDays)) {
        const daysUntil = offsetDays;
        await showReminderNotification(subscription.name, daysUntil, true);

        // Mark reminder as sent
        schedule.lastTrialRemindersSent[offsetDays] = now;
      }
    }
  }

  // Update schedule
  schedule.updatedAt = now;
  await db.reminders.put(schedule);
}

/**
 * Sync reminder schedule when subscription changes
 */
export async function syncReminderSchedule(subscription: Subscription): Promise<void> {
  let schedule = await db.reminders.get(subscription.id!);

  if (!schedule) {
    schedule = {
      subscriptionId: subscription.id!,
      chargeReminderDays: subscription.reminderDays,
      trialReminderDays: subscription.reminderDays,
      lastChargeRemindersSent: {},
      lastTrialRemindersSent: {},
      timezone: getCurrentTimezone(),
      nextChargeDateSnapshot: subscription.nextChargeDate,
      nextTrialDateSnapshot: subscription.trialEndDate,
      updatedAt: getNowISO(),
    };
  } else {
    // Update reminder days if they changed
    schedule.chargeReminderDays = subscription.reminderDays;
    schedule.trialReminderDays = subscription.reminderDays;

    // Reset reminders if dates changed
    if (schedule.nextChargeDateSnapshot !== subscription.nextChargeDate) {
      schedule.lastChargeRemindersSent = {};
      schedule.nextChargeDateSnapshot = subscription.nextChargeDate;
    }

    if (schedule.nextTrialDateSnapshot !== subscription.trialEndDate) {
      schedule.lastTrialRemindersSent = {};
      schedule.nextTrialDateSnapshot = subscription.trialEndDate;
    }

    schedule.updatedAt = getNowISO();
  }

  await db.reminders.put(schedule);
}

/**
 * Clear reminders for a canceled subscription
 */
export async function clearReminders(subscriptionId: string): Promise<void> {
  await db.reminders.delete(subscriptionId);
}

/**
 * Evaluate all reminders (call on app start or visibility change)
 */
export async function evaluateAllReminders(): Promise<void> {
  const subscriptions = await db.subscriptions.toArray();

  for (const subscription of subscriptions) {
    if (subscription.id) {
      await evaluateReminders(subscription);
    }
  }
}
