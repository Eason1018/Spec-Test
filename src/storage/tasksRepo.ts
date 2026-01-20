import { db } from './db';
import type { CancellationTask as DBCancellationTask } from './db';
import type { CancellationTask } from '@/models/types';
import { getNowISO } from '@/utils/dates';

/**
 * Create a cancellation task
 */
export async function createCancellationTask(
  subscriptionId: string,
  label: string
): Promise<CancellationTask> {
  const now = getNowISO();
  const id = crypto.randomUUID();

  const task: DBCancellationTask = {
    id,
    subscriptionId,
    label: label.trim(),
    isComplete: false,
    updatedAt: now,
  };

  await db.tasks.add(task);

  return task as CancellationTask;
}

/**
 * Get cancellation tasks for a subscription
 */
export async function getCancellationTasks(subscriptionId: string): Promise<CancellationTask[]> {
  const tasks = await db.tasks.where('subscriptionId').equals(subscriptionId).toArray();

  return tasks as CancellationTask[];
}

/**
 * Toggle task completion
 */
export async function toggleTaskCompletion(id: string): Promise<CancellationTask> {
  const existing = await db.tasks.get(id);

  if (!existing) {
    throw new Error(`Task with id ${id} not found`);
  }

  const now = getNowISO();
  const updated: DBCancellationTask = {
    ...existing,
    isComplete: !existing.isComplete,
    completedAt: !existing.isComplete ? now : undefined,
    updatedAt: now,
  };

  await db.tasks.put(updated);

  return updated as CancellationTask;
}

/**
 * Update task label
 */
export async function updateTaskLabel(id: string, label: string): Promise<CancellationTask> {
  const existing = await db.tasks.get(id);

  if (!existing) {
    throw new Error(`Task with id ${id} not found`);
  }

  const updated: DBCancellationTask = {
    ...existing,
    label: label.trim(),
    updatedAt: getNowISO(),
  };

  await db.tasks.put(updated);

  return updated as CancellationTask;
}

/**
 * Delete a cancellation task
 */
export async function deleteCancellationTask(id: string): Promise<void> {
  await db.tasks.delete(id);
}
