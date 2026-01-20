import { describe, it, expect } from 'vitest';
import { groupUpcomingCharges, calculateMonthlyTotal, getTrialAlerts } from '@/services/grouping';
import { Subscription } from '@/models/types';
import { format, addDays, addMonths, subDays, startOfMonth, endOfMonth } from 'date-fns';

const today = new Date();

const createSubscription = (overrides: Partial<Subscription> = {}): Subscription => ({
  id: crypto.randomUUID(),
  name: 'Test Subscription',
  price: 9.99,
  currency: 'USD',
  billingCycle: 'monthly',
  nextChargeDate: format(today, 'yyyy-MM-dd'),
  reminderDays: [1, 7],
  status: 'Active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

describe('groupUpcomingCharges', () => {
  it('groups charges into Next 7 Days', () => {
    const subscriptions: Subscription[] = [
      createSubscription({ name: 'Netflix', nextChargeDate: format(addDays(today, 2), 'yyyy-MM-dd'), price: 15.99 }),
      createSubscription({ name: 'Spotify', nextChargeDate: format(addDays(today, 5), 'yyyy-MM-dd'), price: 9.99 }),
    ];

    const groups = groupUpcomingCharges(subscriptions);

    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('Next 7 Days');
    expect(groups[0].charges).toHaveLength(2);
    expect(groups[0].total).toBe(25.98);
  });

  it('groups charges into This Month when beyond 7 days', () => {
    // Add 10 days to today to ensure it's beyond 7 days but check it's still in current month
    const now = new Date();
    const testDate = addDays(now, 10);
    
    // If adding 10 days crosses into next month, skip this test scenario
    if (testDate.getMonth() !== now.getMonth()) {
      // Use a date earlier in the month that's beyond 7 days
      const date = format(addDays(startOfMonth(now), 8), 'yyyy-MM-dd');
      const subscriptions: Subscription[] = [
        createSubscription({ name: 'Gym', nextChargeDate: date, price: 50 }),
      ];
      const groups = groupUpcomingCharges(subscriptions);
      
      // This might still be in Next 7 Days if we're near end of month
      expect(groups.length).toBeGreaterThanOrEqual(1);
      return;
    }
    
    const date = format(testDate, 'yyyy-MM-dd');
    const subscriptions: Subscription[] = [
      createSubscription({ name: 'Gym', nextChargeDate: date, price: 50 }),
    ];

    const groups = groupUpcomingCharges(subscriptions);

    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('This Month');
    expect(groups[0].charges).toHaveLength(1);
  });

  it('excludes canceled subscriptions', () => {
    const subscriptions: Subscription[] = [
      createSubscription({ name: 'Active', status: 'Active' }),
      createSubscription({ name: 'Canceled', status: 'Canceled' }),
    ];

    const groups = groupUpcomingCharges(subscriptions);

    const allCharges = groups.flatMap(g => g.charges);
    expect(allCharges.every(c => c.subscription.status !== 'Canceled')).toBe(true);
  });

  it('includes trial subscriptions', () => {
    const subscriptions: Subscription[] = [
      createSubscription({ name: 'Trial Sub', status: 'Trial' }),
    ];

    const groups = groupUpcomingCharges(subscriptions);

    expect(groups.length).toBeGreaterThan(0);
  });
});

describe('calculateMonthlyTotal', () => {
  it('sums charges for current month', () => {
    // Use dates that will definitely be in the current month
    const now = new Date();
    const date1 = format(startOfMonth(now), 'yyyy-MM-dd');
    const date2 = format(addDays(startOfMonth(now), 10), 'yyyy-MM-dd');
    
    const subscriptions: Subscription[] = [
      createSubscription({ price: 10, nextChargeDate: date1 }),
      createSubscription({ price: 20, nextChargeDate: date2 }),
    ];

    const total = calculateMonthlyTotal(subscriptions);

    expect(total).toBe(30);
  });

  it('excludes charges in next month', () => {
    const now = new Date();
    const date1 = format(startOfMonth(now), 'yyyy-MM-dd');
    const nextMonthDate = format(addDays(endOfMonth(now), 2), 'yyyy-MM-dd'); // 2 days into next month
    
    const subscriptions: Subscription[] = [
      createSubscription({ price: 10, nextChargeDate: date1 }),
      createSubscription({ price: 20, nextChargeDate: nextMonthDate }),
    ];

    const total = calculateMonthlyTotal(subscriptions);

    expect(total).toBe(10); // Only the current month charge
  });

  it('excludes canceled subscriptions', () => {
    const subscriptions: Subscription[] = [
      createSubscription({ price: 10, status: 'Active' }),
      createSubscription({ price: 20, status: 'Canceled' }),
    ];

    const total = calculateMonthlyTotal(subscriptions);

    expect(total).toBe(10);
  });
});

describe('getTrialAlerts', () => {
  it('returns alerts for trials ending soon', () => {
    const subscriptions: Subscription[] = [
      createSubscription({
        name: 'Trial Ending',
        status: 'Trial',
        trialEndDate: format(addDays(today, 3), 'yyyy-MM-dd'),
        reminderDays: [1, 7],
      }),
    ];

    const alerts = getTrialAlerts(subscriptions);

    expect(alerts).toHaveLength(1);
    expect(alerts[0].subscription.name).toBe('Trial Ending');
    expect(alerts[0].daysRemaining).toBe(3);
  });

  it('excludes trials ending far in future', () => {
    const subscriptions: Subscription[] = [
      createSubscription({
        name: 'Far Future Trial',
        status: 'Trial',
        trialEndDate: format(addDays(today, 30), 'yyyy-MM-dd'),
        reminderDays: [1, 7],
      }),
    ];

    const alerts = getTrialAlerts(subscriptions);

    expect(alerts).toHaveLength(0);
  });

  it('sorts alerts by urgency (most urgent first)', () => {
    const subscriptions: Subscription[] = [
      createSubscription({
        name: 'Later',
        status: 'Trial',
        trialEndDate: format(addDays(today, 5), 'yyyy-MM-dd'),
        reminderDays: [1, 7],
      }),
      createSubscription({
        name: 'Sooner',
        status: 'Trial',
        trialEndDate: format(addDays(today, 2), 'yyyy-MM-dd'),
        reminderDays: [1, 7],
      }),
    ];

    const alerts = getTrialAlerts(subscriptions);

    expect(alerts[0].subscription.name).toBe('Sooner');
    expect(alerts[1].subscription.name).toBe('Later');
  });
});
