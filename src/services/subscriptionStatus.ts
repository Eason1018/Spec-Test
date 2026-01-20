import { cancelSubscription, reactivateSubscription } from '@/storage/subscriptionsRepo';
import type { Subscription } from '@/models/types';

/**
 * Cancel a subscription
 */
export async function handleCancelSubscription(id: string): Promise<Subscription> {
  return await cancelSubscription(id);
}

/**
 * Reactivate a canceled subscription
 */
export async function handleReactivateSubscription(id: string): Promise<Subscription> {
  return await reactivateSubscription(id);
}

/**
 * Toggle subscription status between Active and Canceled
 */
export async function toggleSubscriptionStatus(
  subscription: Subscription
): Promise<Subscription> {
  if (subscription.status === 'Canceled') {
    return await reactivateSubscription(subscription.id);
  } else {
    return await cancelSubscription(subscription.id);
  }
}
