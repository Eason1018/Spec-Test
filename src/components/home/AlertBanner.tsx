import type { TrialAlert } from '@/models/types';
import { formatRelativeDate } from '@/utils/dates';

interface AlertBannerProps {
  alerts: TrialAlert[];
}

export function AlertBanner({ alerts }: AlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.subscription.id}
          className="card bg-amber-50 border-amber-200 flex items-start gap-3"
        >
          <svg
            className="w-5 h-5 text-accent-amber flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div className="flex-1">
            <p className="font-medium text-calm-900">{alert.subscription.name}</p>
            <p className="text-sm text-calm-700">
              Trial ends {formatRelativeDate(alert.trialEndDate)}
              {alert.daysRemaining < 0 && ' (overdue)'}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
