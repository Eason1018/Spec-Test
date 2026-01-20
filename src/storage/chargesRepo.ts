import { db } from './db';
import type { ChargeHistoryEntry as DBChargeHistoryEntry } from './db';
import type { ChargeHistoryEntry } from '@/models/types';
import { getNowISO } from '@/utils/dates';

/**
 * Create a charge history entry
 */
export async function createChargeEntry(
  subscriptionId: string,
  chargeDate: string,
  amount: number,
  description?: string
): Promise<ChargeHistoryEntry> {
  const now = getNowISO();
  const id = crypto.randomUUID();

  const entry: DBChargeHistoryEntry = {
    id,
    subscriptionId,
    chargeDate,
    amount,
    description: description?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  await db.charges.add(entry);

  return entry as ChargeHistoryEntry;
}

/**
 * Get charge history for a subscription
 */
export async function getChargeHistory(subscriptionId: string): Promise<ChargeHistoryEntry[]> {
  const charges = await db.charges.where('subscriptionId').equals(subscriptionId).toArray();

  // Sort by chargeDate descending (most recent first)
  charges.sort((a, b) => new Date(b.chargeDate).getTime() - new Date(a.chargeDate).getTime());

  return charges as ChargeHistoryEntry[];
}

/**
 * Update a charge history entry
 */
export async function updateChargeEntry(
  id: string,
  chargeDate: string,
  amount: number,
  description?: string
): Promise<ChargeHistoryEntry> {
  const existing = await db.charges.get(id);

  if (!existing) {
    throw new Error(`Charge history entry with id ${id} not found`);
  }

  const updated: DBChargeHistoryEntry = {
    ...existing,
    chargeDate,
    amount,
    description: description?.trim() || undefined,
    updatedAt: getNowISO(),
  };

  await db.charges.put(updated);

  return updated as ChargeHistoryEntry;
}

/**
 * Delete a charge history entry
 */
export async function deleteChargeEntry(id: string): Promise<void> {
  await db.charges.delete(id);
}
