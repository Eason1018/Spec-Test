import { useState } from 'react';
import type { ChargeHistoryEntry } from '@/models/types';
import { validateChargeEntry } from '@/utils/validation';
import { getTodayISO, formatDisplayDate } from '@/utils/dates';
import { createChargeEntry } from '@/storage/chargesRepo';

interface ChargeHistoryFormProps {
  subscriptionId: string;
  onSuccess: (entry: ChargeHistoryEntry) => void;
}

export function ChargeHistoryForm({ subscriptionId, onSuccess }: ChargeHistoryFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [chargeDate, setChargeDate] = useState(getTodayISO());
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateChargeEntry(chargeDate, amount, description);

    if (!validation.valid) {
      setError(validation.errors[0].message);
      return;
    }

    try {
      const entry = await createChargeEntry(
        subscriptionId,
        chargeDate,
        parseFloat(amount),
        description || undefined
      );

      onSuccess(entry);

      // Reset form
      setChargeDate(getTodayISO());
      setAmount('');
      setDescription('');
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add charge entry');
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="text-accent-blue hover:text-blue-600 text-sm font-medium"
      >
        + Add Charge
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card bg-calm-50 space-y-3">
      <h4 className="font-medium text-calm-900">Add Charge Entry</h4>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label text-xs">Date</label>
          <input
            type="date"
            className="input text-sm"
            value={chargeDate}
            onChange={(e) => setChargeDate(e.target.value)}
          />
        </div>

        <div>
          <label className="label text-xs">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="input text-sm"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>

      <div>
        <label className="label text-xs">Description (optional)</label>
        <input
          type="text"
          className="input text-sm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Payment details..."
        />
      </div>

      <div className="flex gap-2">
        <button type="submit" className="btn-primary text-sm px-3 py-1.5">
          Add
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="btn-secondary text-sm px-3 py-1.5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

interface ChargeHistoryListProps {
  charges: ChargeHistoryEntry[];
}

export function ChargeHistoryList({ charges }: ChargeHistoryListProps) {
  if (charges.length === 0) {
    return (
      <p className="text-sm text-calm-600 text-center py-4">
        No charge history yet. Add entries to track payments.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {charges.map((charge) => (
        <div key={charge.id} className="flex justify-between items-start py-2 border-b border-calm-200 last:border-0">
          <div>
            <p className="text-sm font-medium text-calm-900">
              {formatDisplayDate(charge.chargeDate)}
            </p>
            {charge.description && (
              <p className="text-xs text-calm-600 mt-0.5">{charge.description}</p>
            )}
          </div>
          <p className="text-sm font-semibold text-calm-900">${charge.amount.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
