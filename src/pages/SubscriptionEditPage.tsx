import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SubscriptionForm } from '@/components/subscriptions/SubscriptionForm';
import { InlineAlert } from '@/components/common/InlineAlert';
import type { SubscriptionFormData } from '@/models/types';
import {
  getSubscription,
  createSubscription,
  updateSubscription,
} from '@/storage/subscriptionsRepo';

export function SubscriptionEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = id !== undefined && id !== 'new';

  const [initialData, setInitialData] = useState<SubscriptionFormData | undefined>();
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing) {
      loadSubscription();
    }
  }, [id]);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      const subscription = await getSubscription(id!);

      if (!subscription) {
        setError('Subscription not found');
        return;
      }

      // Convert to form data
      setInitialData({
        name: subscription.name,
        category: subscription.category,
        price: subscription.price.toString(),
        currency: subscription.currency,
        billingCycle: subscription.billingCycle,
        nextChargeDate: subscription.nextChargeDate,
        trialEndDate: subscription.trialEndDate,
        reminderDays: subscription.reminderDays,
        status: subscription.status,
        notes: subscription.notes,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: SubscriptionFormData) => {
    try {
      setError(null);
      setSuccess(null);

      if (isEditing) {
        await updateSubscription(id!, data);
        setSuccess('Subscription updated successfully');
      } else {
        await createSubscription(data);
        setSuccess('Subscription created successfully');
      }

      // Navigate back after short delay
      setTimeout(() => {
        navigate('/subscriptions');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save subscription');
    }
  };

  const handleCancel = () => {
    navigate(-1);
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

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-calm-900 mb-6">
        {isEditing ? 'Edit Subscription' : 'Add Subscription'}
      </h1>

      {error && (
        <div className="mb-4">
          <InlineAlert type="error" message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {success && (
        <div className="mb-4">
          <InlineAlert type="success" message={success} />
        </div>
      )}

      <div className="card">
        <SubscriptionForm
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel={isEditing ? 'Update' : 'Create'}
        />
      </div>
    </div>
  );
}

export default SubscriptionEditPage;
