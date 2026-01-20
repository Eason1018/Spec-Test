import { Link } from 'react-router-dom';
import type { Subscription } from '@/models/types';
import { formatDisplayDate } from '@/utils/dates';

interface SubscriptionListItemProps {
  subscription: Subscription;
}

export function SubscriptionListItem({ subscription }: SubscriptionListItemProps) {
  const statusStyles = {
    Trial: 'bg-blue-100 text-blue-800',
    Active: 'bg-green-100 text-green-800',
    Canceled: 'bg-calm-200 text-calm-700',
  };

  return (
    <Link to={`/subscriptions/${subscription.id}`} className="card block hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-calm-900 truncate">{subscription.name}</h3>
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded ${
                statusStyles[subscription.status]
              }`}
            >
              {subscription.status}
            </span>
          </div>

          {subscription.category && (
            <p className="text-sm text-calm-600 mb-2">{subscription.category}</p>
          )}

          <div className="flex items-center gap-4 text-sm text-calm-600">
            <span>Next charge: {formatDisplayDate(subscription.nextChargeDate)}</span>
            {subscription.status === 'Trial' && subscription.trialEndDate && (
              <span className="text-accent-amber">
                Trial ends: {formatDisplayDate(subscription.trialEndDate)}
              </span>
            )}
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <p className="text-lg font-bold text-calm-900">${subscription.price.toFixed(2)}</p>
          <p className="text-xs text-calm-600">{subscription.billingCycle}</p>
        </div>
      </div>
    </Link>
  );
}
