import type { Subscription, UpcomingCharge, ChargeGroup, TrialAlert } from '@/models/types';
import {
  isWithinNext7Days,
  isWithinThisMonth,
  daysUntil,
  isOverdue,
} from '@/utils/dates';
import { parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

/**
 * Group subscriptions by their next charge date
 */
export function groupUpcomingCharges(subscriptions: Subscription[]): ChargeGroup[] {
  const activeSubscriptions = subscriptions.filter(
    (s) => s.status === 'Active' || s.status === 'Trial'
  );

  const next7Days: UpcomingCharge[] = [];
  const thisMonth: UpcomingCharge[] = [];

  for (const subscription of activeSubscriptions) {
    const charge: UpcomingCharge = {
      subscription,
      dueDate: subscription.nextChargeDate,
      amount: subscription.price,
      daysUntil: daysUntil(subscription.nextChargeDate),
    };

    if (isWithinNext7Days(subscription.nextChargeDate) || isOverdue(subscription.nextChargeDate)) {
      next7Days.push(charge);
    } else if (isWithinThisMonth(subscription.nextChargeDate)) {
      thisMonth.push(charge);
    }
  }

  // Sort by date ascending
  const sortByDate = (a: UpcomingCharge, b: UpcomingCharge) =>
    parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime();

  next7Days.sort(sortByDate);
  thisMonth.sort(sortByDate);

  const groups: ChargeGroup[] = [];

  if (next7Days.length > 0) {
    groups.push({
      label: 'Next 7 Days',
      charges: next7Days,
      total: next7Days.reduce((sum, c) => sum + c.amount, 0),
    });
  }

  if (thisMonth.length > 0) {
    groups.push({
      label: 'This Month',
      charges: thisMonth,
      total: thisMonth.reduce((sum, c) => sum + c.amount, 0),
    });
  }

  return groups;
}

/**
 * Calculate monthly total for all active subscriptions
 */
export function calculateMonthlyTotal(subscriptions: Subscription[]): number {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const activeSubscriptions = subscriptions.filter(
    (s) => s.status === 'Active' || s.status === 'Trial'
  );

  const monthlyCharges = activeSubscriptions.filter((s) => {
    const chargeDate = parseISO(s.nextChargeDate);
    return isWithinInterval(chargeDate, { start: monthStart, end: monthEnd });
  });

  return monthlyCharges.reduce((sum, s) => sum + s.price, 0);
}

/**
 * Get trial ending alerts
 */
export function getTrialAlerts(subscriptions: Subscription[]): TrialAlert[] {
  const trialSubscriptions = subscriptions.filter(
    (s) => s.status === 'Trial' && s.trialEndDate
  );

  const alerts: TrialAlert[] = [];

  for (const subscription of trialSubscriptions) {
    if (!subscription.trialEndDate) continue;

    const daysRemaining = daysUntil(subscription.trialEndDate);

    // Show alerts if trial ends within reminder window or is overdue
    const shouldAlert =
      daysRemaining <= Math.max(...subscription.reminderDays, 7) || daysRemaining < 0;

    if (shouldAlert) {
      alerts.push({
        subscription,
        trialEndDate: subscription.trialEndDate,
        daysRemaining,
      });
    }
  }

  // Sort by days remaining (most urgent first)
  alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);

  return alerts;
}
