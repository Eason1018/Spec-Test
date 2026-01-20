import { useState } from 'react';
import type { SubscriptionFormData, ValidationError } from '@/models/types';
import { validateSubscription } from '@/utils/validation';
import { getTodayISO } from '@/utils/dates';

interface SubscriptionFormProps {
  initialData?: SubscriptionFormData;
  onSubmit: (data: SubscriptionFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export function SubscriptionForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
}: SubscriptionFormProps) {
  const [formData, setFormData] = useState<SubscriptionFormData>(
    initialData || {
      name: '',
      category: '',
      price: '',
      currency: 'USD',
      billingCycle: 'monthly',
      nextChargeDate: getTodayISO(),
      trialEndDate: '',
      reminderDays: [1, 7],
      status: 'Active',
      notes: '',
    }
  );

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [touched, setTouched] = useState<Set<string>>(new Set());

  const handleChange = (field: keyof SubscriptionFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => new Set(prev).add(field));
  };

  const handleReminderDaysChange = (value: string) => {
    const days = value
      .split(',')
      .map((d) => parseInt(d.trim()))
      .filter((d) => !isNaN(d));
    handleChange('reminderDays', days);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateSubscription(formData);
    setErrors(validation.errors);

    if (validation.valid) {
      onSubmit(formData);
    } else {
      // Mark all fields as touched to show all errors
      const allFields = new Set(validation.errors.map((e) => e.field));
      setTouched(allFields);
    }
  };

  const getFieldError = (field: string): string | undefined => {
    if (!touched.has(field)) return undefined;
    return errors.find((e) => e.field === field)?.message;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div>
        <label htmlFor="name" className="label">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          className={`input ${getFieldError('name') ? 'border-red-500' : ''}`}
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => setTouched((prev) => new Set(prev).add('name'))}
          placeholder="Netflix, Spotify, etc."
        />
        {getFieldError('name') && (
          <p className="text-sm text-red-600 mt-1">{getFieldError('name')}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="label">
          Category
        </label>
        <input
          id="category"
          type="text"
          className="input"
          value={formData.category}
          onChange={(e) => handleChange('category', e.target.value)}
          placeholder="Entertainment, Software, etc."
        />
      </div>

      {/* Price and Currency */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="label">
            Price <span className="text-red-500">*</span>
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            className={`input ${getFieldError('price') ? 'border-red-500' : ''}`}
            value={formData.price}
            onChange={(e) => handleChange('price', e.target.value)}
            onBlur={() => setTouched((prev) => new Set(prev).add('price'))}
            placeholder="9.99"
          />
          {getFieldError('price') && (
            <p className="text-sm text-red-600 mt-1">{getFieldError('price')}</p>
          )}
        </div>

        <div>
          <label htmlFor="currency" className="label">
            Currency
          </label>
          <select
            id="currency"
            className="input"
            value={formData.currency}
            onChange={(e) => handleChange('currency', e.target.value)}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
          </select>
        </div>
      </div>

      {/* Billing Cycle */}
      <div>
        <label htmlFor="billingCycle" className="label">
          Billing Cycle <span className="text-red-500">*</span>
        </label>
        <select
          id="billingCycle"
          className="input"
          value={formData.billingCycle}
          onChange={(e) => handleChange('billingCycle', e.target.value as 'monthly' | 'yearly')}
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      {/* Next Charge Date */}
      <div>
        <label htmlFor="nextChargeDate" className="label">
          Next Charge Date <span className="text-red-500">*</span>
        </label>
        <input
          id="nextChargeDate"
          type="date"
          className={`input ${getFieldError('nextChargeDate') ? 'border-red-500' : ''}`}
          value={formData.nextChargeDate}
          onChange={(e) => handleChange('nextChargeDate', e.target.value)}
          onBlur={() => setTouched((prev) => new Set(prev).add('nextChargeDate'))}
        />
        {getFieldError('nextChargeDate') && (
          <p className="text-sm text-red-600 mt-1">{getFieldError('nextChargeDate')}</p>
        )}
      </div>

      {/* Trial End Date */}
      <div>
        <label htmlFor="trialEndDate" className="label">
          Trial End Date
        </label>
        <input
          id="trialEndDate"
          type="date"
          className={`input ${getFieldError('trialEndDate') ? 'border-red-500' : ''}`}
          value={formData.trialEndDate}
          onChange={(e) => handleChange('trialEndDate', e.target.value)}
          onBlur={() => setTouched((prev) => new Set(prev).add('trialEndDate'))}
        />
        {getFieldError('trialEndDate') && (
          <p className="text-sm text-red-600 mt-1">{getFieldError('trialEndDate')}</p>
        )}
      </div>

      {/* Reminder Days */}
      <div>
        <label htmlFor="reminderDays" className="label">
          Reminder Days (comma-separated, 0-30)
        </label>
        <input
          id="reminderDays"
          type="text"
          className="input"
          value={formData.reminderDays.join(', ')}
          onChange={(e) => handleReminderDaysChange(e.target.value)}
          placeholder="1, 7, 14"
        />
        <p className="text-xs text-calm-600 mt-1">
          Days before charge/trial end to send reminders
        </p>
      </div>

      {/* Status */}
      <div>
        <label htmlFor="status" className="label">
          Status <span className="text-red-500">*</span>
        </label>
        <select
          id="status"
          className="input"
          value={formData.status}
          onChange={(e) =>
            handleChange('status', e.target.value as 'Trial' | 'Active' | 'Canceled')
          }
        >
          <option value="Trial">Trial</option>
          <option value="Active">Active</option>
          <option value="Canceled">Canceled</option>
        </select>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="label">
          Notes
        </label>
        <textarea
          id="notes"
          className="input"
          rows={3}
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Additional information..."
        />
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 pt-4">
        <button type="submit" className="btn-primary flex-1">
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
      </div>
    </form>
  );
}
