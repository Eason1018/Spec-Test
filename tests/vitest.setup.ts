import '@testing-library/jest-dom';
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test case
afterEach(() => {
  cleanup();
});

// Mock Notification API
global.Notification = {
  permission: 'default',
  requestPermission: async () => 'default',
} as any;

// Mock service worker
global.navigator.serviceWorker = {
  register: async () => ({}) as any,
} as any;
