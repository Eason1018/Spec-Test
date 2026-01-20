/**
 * Notification service for reminder alerts
 */

export type NotificationPermission = 'default' | 'granted' | 'denied';

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('Notifications not supported in this browser');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    return permission as NotificationPermission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
}

/**
 * Get current notification permission
 */
export function getNotificationPermission(): NotificationPermission {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission as NotificationPermission;
}

/**
 * Show a notification
 */
export async function showNotification(
  title: string,
  options?: NotificationOptions
): Promise<Notification | null> {
  const permission = getNotificationPermission();

  if (permission !== 'granted') {
    console.warn('Notification permission not granted');
    return null;
  }

  try {
    // If service worker is available, use it for persistent notifications
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, options);
      return null; // Service worker notifications don't return Notification object
    }

    // Fallback to regular notification
    return new Notification(title, options);
  } catch (error) {
    console.error('Error showing notification:', error);
    return null;
  }
}

/**
 * Show reminder notification for a subscription
 */
export async function showReminderNotification(
  subscriptionName: string,
  daysUntil: number,
  isTrialReminder: boolean = false
): Promise<void> {
  const type = isTrialReminder ? 'trial' : 'charge';
  const typeLabel = isTrialReminder ? 'trial ends' : 'charge';

  let body: string;
  if (daysUntil === 0) {
    body = `Your ${subscriptionName} ${typeLabel} is today!`;
  } else if (daysUntil === 1) {
    body = `Your ${subscriptionName} ${typeLabel} is tomorrow`;
  } else {
    body = `Your ${subscriptionName} ${typeLabel} in ${daysUntil} days`;
  }

  await showNotification('Subscription Reminder', {
    body,
    icon: '/icon-192.png',
    badge: '/icon-72.png',
    tag: `reminder-${type}-${subscriptionName}`,
    requireInteraction: false,
    silent: false,
  });
}

/**
 * Check if notifications are supported
 */
export function areNotificationsSupported(): boolean {
  return 'Notification' in window;
}
