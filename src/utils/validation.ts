import type { SubscriptionFormData, ValidationResult, ValidationError } from '@/models/types';
import { isValid, parseISO, isFuture, isToday } from 'date-fns';

/**
 * Validate subscription form data
 */
export function validateSubscription(data: SubscriptionFormData): ValidationResult {
  const errors: ValidationError[] = [];

  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (data.name.length > 120) {
    errors.push({ field: 'name', message: 'Name must be 120 characters or less' });
  }

  // Category validation (optional but bounded)
  if (data.category && data.category.length > 60) {
    errors.push({ field: 'category', message: 'Category must be 60 characters or less' });
  }

  // Price validation
  const price = parseFloat(data.price);
  if (isNaN(price) || !isFinite(price)) {
    errors.push({ field: 'price', message: 'Price must be a valid number' });
  } else if (price < 0) {
    errors.push({ field: 'price', message: 'Price cannot be negative' });
  }

  // Next charge date validation
  if (!data.nextChargeDate) {
    errors.push({ field: 'nextChargeDate', message: 'Next charge date is required' });
  } else {
    const nextDate = parseISO(data.nextChargeDate);
    if (!isValid(nextDate)) {
      errors.push({ field: 'nextChargeDate', message: 'Invalid date format' });
    }
  }

  // Trial end date validation (optional)
  if (data.trialEndDate) {
    const trialDate = parseISO(data.trialEndDate);
    if (!isValid(trialDate)) {
      errors.push({ field: 'trialEndDate', message: 'Invalid date format' });
    } else if (!isFuture(trialDate) && !isToday(trialDate)) {
      errors.push({ field: 'trialEndDate', message: 'Trial end date must be today or in the future' });
    }
  }

  // Reminder days validation
  if (data.reminderDays && data.reminderDays.length > 0) {
    const invalidDays = data.reminderDays.filter((d) => d < 0 || d > 30);
    if (invalidDays.length > 0) {
      errors.push({ field: 'reminderDays', message: 'Reminder days must be between 0 and 30' });
    }
  }

  // Notes validation (optional but bounded)
  if (data.notes && data.notes.length > 500) {
    errors.push({ field: 'notes', message: 'Notes must be 500 characters or less' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate charge history entry
 */
export function validateChargeEntry(
  chargeDate: string,
  amount: string | number,
  description?: string
): ValidationResult {
  const errors: ValidationError[] = [];

  // Date validation
  if (!chargeDate) {
    errors.push({ field: 'chargeDate', message: 'Charge date is required' });
  } else {
    const date = parseISO(chargeDate);
    if (!isValid(date)) {
      errors.push({ field: 'chargeDate', message: 'Invalid date format' });
    }
  }

  // Amount validation
  const amt = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(amt) || !isFinite(amt)) {
    errors.push({ field: 'amount', message: 'Amount must be a valid number' });
  } else if (amt < 0) {
    errors.push({ field: 'amount', message: 'Amount cannot be negative' });
  }

  // Description validation (optional but bounded)
  if (description && description.length > 200) {
    errors.push({ field: 'description', message: 'Description must be 200 characters or less' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate cancellation task
 */
export function validateCancellationTask(label: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!label || label.trim().length === 0) {
    errors.push({ field: 'label', message: 'Task label is required' });
  } else if (label.length > 120) {
    errors.push({ field: 'label', message: 'Task label must be 120 characters or less' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize reminder days: remove duplicates, sort, clamp to 0-30
 */
export function sanitizeReminderDays(days: number[]): number[] {
  const unique = [...new Set(days)];
  const clamped = unique.map((d) => Math.max(0, Math.min(30, d)));
  return clamped.sort((a, b) => a - b);
}
