import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Subscription, ChargeHistoryEntry, CancellationTask } from '@/models/types';
import { getSubscription } from '@/storage/subscriptionsRepo';
import { getChargeHistory } from '@/storage/chargesRepo';
import { getCancellationTasks } from '@/storage/tasksRepo';
import { toggleSubscriptionStatus } from '@/services/subscriptionStatus';
import { formatDisplayDate } from '@/utils/dates';
import { ChargeHistoryForm, ChargeHistoryList } from '@/components/subscriptions/ChargeHistoryForm';
import { CancellationChecklist } from '@/components/subscriptions/CancellationChecklist';
import { InlineAlert } from '@/components/common/InlineAlert';

export function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [charges, setCharges] = useState<ChargeHistoryEntry[]>([]);
  const [tasks, setTasks] = useState<CancellationTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [sub, chargeHistory, cancellationTasks] = await Promise.all([
        getSubscription(id!),
        getChargeHistory(id!),
        getCancellationTasks(id!),
      ]);

      if (!sub) {
        setError('Subscription not found');
        return;
      }

      setSubscription(sub);
      setCharges(chargeHistory);
      setTasks(cancellationTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!subscription) return;

    try {
      setError(null);
      const updated = await toggleSubscriptionStatus(subscription);
      setSubscription(updated);
      setSuccessMessage(
        updated.status === 'Canceled'
          ? 'Subscription canceled'
          : 'Subscription reactivated'
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-blue mx-auto mb-4"></div>
          <p className="text-calm-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !subscription) {
    return (
      <div className="space-y-4">
        <InlineAlert type="error" message={error || 'Subscription not found'} />
        <button onClick={() => navigate('/subscriptions')} className="btn-secondary">
          Back to List
        </button>
      </div>
    );
  }

  const statusStyles = {
    Trial: 'bg-blue-100 text-blue-800',
    Active: 'bg-green-100 text-green-800',
    Canceled: 'bg-calm-200 text-calm-700',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/subscriptions" className="text-accent-blue hover:text-blue-600 text-sm mb-2 inline-block">
          ← Back to list
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-calm-900">{subscription.name}</h1>
            {subscription.category && (
              <p className="text-calm-600 mt-1">{subscription.category}</p>
            )}
          </div>
          <span
            className={`px-3 py-1 text-sm font-medium rounded ${statusStyles[subscription.status]}`}
          >
            {subscription.status}
          </span>
        </div>
      </div>

      {successMessage && (
        <InlineAlert type="success" message={successMessage} onDismiss={() => setSuccessMessage(null)} />
      )}

      {error && (
        <InlineAlert type="error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Details Card */}
      <div className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-calm-600">Price</p>
            <p className="text-lg font-bold text-calm-900">
              ${subscription.price.toFixed(2)} <span className="text-sm font-normal">/ {subscription.billingCycle}</span>
            </p>
          </div>

          <div>
            <p className="text-sm text-calm-600">Next Charge</p>
            <p className="text-lg font-semibold text-calm-900">
              {formatDisplayDate(subscription.nextChargeDate)}
            </p>
          </div>
        </div>

        {subscription.status === 'Trial' && subscription.trialEndDate && (
          <div>
            <p className="text-sm text-calm-600">Trial Ends</p>
            <p className="text-lg font-semibold text-accent-amber">
              {formatDisplayDate(subscription.trialEndDate)}
            </p>
          </div>
        )}

        {subscription.notes && (
          <div>
            <p className="text-sm text-calm-600">Notes</p>
            <p className="text-calm-900">{subscription.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Link to={`/subscriptions/${id}/edit`} className="btn-primary flex-1">
            Edit
          </Link>
          <button onClick={handleToggleStatus} className="btn-secondary flex-1">
            {subscription.status === 'Canceled' ? 'Reactivate' : 'Cancel'}
          </button>
        </div>
      </div>

      {/* Charge History */}
      <div className="card space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-calm-900">Charge History</h2>
          <ChargeHistoryForm subscriptionId={id!} onSuccess={loadData} />
        </div>
        <ChargeHistoryList charges={charges} />
      </div>

      {/* Cancellation Checklist */}
      <div className="card">
        <CancellationChecklist subscriptionId={id!} tasks={tasks} onUpdate={loadData} />
      </div>
    </div>
  );
}

export default SubscriptionDetailPage;
