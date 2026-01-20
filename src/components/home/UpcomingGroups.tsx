import type { ChargeGroup } from '@/models/types';
import { formatDisplayDate } from '@/utils/dates';

interface UpcomingGroupsProps {
  groups: ChargeGroup[];
}

export function UpcomingGroups({ groups }: UpcomingGroupsProps) {
  if (groups.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="w-16 h-16 text-calm-300 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
          />
        </svg>
        <p className="text-calm-600 text-lg">No upcoming charges</p>
        <p className="text-calm-500 text-sm mt-1">Add a subscription to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          <div className="flex justify-between items-baseline mb-3">
            <h3 className="text-lg font-semibold text-calm-900">{group.label}</h3>
            <span className="text-calm-600 font-medium">
              ${group.total.toFixed(2)}
            </span>
          </div>
          <div className="space-y-2">
            {group.charges.map((charge) => (
              <div key={charge.subscription.id} className="card flex justify-between items-center">
                <div className="flex-1">
                  <p className="font-medium text-calm-900">{charge.subscription.name}</p>
                  <p className="text-sm text-calm-600">
                    {formatDisplayDate(charge.dueDate)}
                    {charge.subscription.category && (
                      <span className="ml-2 text-calm-500">• {charge.subscription.category}</span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-calm-900">${charge.amount.toFixed(2)}</p>
                  <p className="text-xs text-calm-600">{charge.subscription.billingCycle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
