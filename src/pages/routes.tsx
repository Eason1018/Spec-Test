import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from './AppShell';
import { HomePage } from './HomePage';
import { SubscriptionEditPage } from './SubscriptionEditPage';
import { SubscriptionsPage } from './SubscriptionsPage';
import { SubscriptionDetailPage } from './SubscriptionDetailPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Navigate to="/home" replace />,
      },
      {
        path: 'home',
        element: <HomePage />,
      },
      {
        path: 'subscriptions',
        element: <SubscriptionsPage />,
      },
      {
        path: 'subscriptions/:id',
        element: <SubscriptionDetailPage />,
      },
      {
        path: 'subscriptions/:id/edit',
        element: <SubscriptionEditPage />,
      },
      {
        path: 'subscriptions/new',
        element: <SubscriptionEditPage />,
      },
    ],
  },
]);
