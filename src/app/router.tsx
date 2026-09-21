import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { ProtectedLayout, protectedLayoutLoader } from '@/app/layouts/protected-layout';
import { PublicLayout } from '@/app/layouts/public-layout';
import { RootLayout } from '@/app/layouts/root-layout';
import { NotFoundRoute } from '@/app/routes/not-found-route';
import { RootErrorBoundary } from '@/app/routes/root-error-boundary';
import { requireAuthenticatedUser } from '@/app/routing/auth-middleware';
import type { AppRouteHandle } from '@/app/routing/route-metadata';

const router = createBrowserRouter([
  {
    id: 'root',
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RootErrorBoundary,
    HydrateFallback: () => <div>Loading initial data...</div>,

    children: [
      {
        Component: PublicLayout,

        children: [
          {
            index: true,

            lazy: {
              Component: async () => {
                const { LoginRoute } = await import('@/app/routes/login-route');

                return LoginRoute;
              },
            },

            handle: {
              title: 'Welcome',
              description: 'A reusable React frontend architecture template.',
            } satisfies AppRouteHandle,
          },

          {
            path: 'login',

            lazy: {
              Component: async () => {
                const { LoginRoute } = await import('@/app/routes/login-route');

                return LoginRoute;
              },
            },

            handle: {
              title: 'Sign in',
              description: 'Sign in to access the protected application.',
            } satisfies AppRouteHandle,
          },
        ],
      },

      {
        id: 'protected',
        path: 'app',
        middleware: [requireAuthenticatedUser],
        loader: protectedLayoutLoader,
        Component: ProtectedLayout,
        handle: {
          title: 'Application',
          requiresAuth: true,
        } satisfies AppRouteHandle,

        children: [
          {
            index: true,

            lazy: {
              Component: async () => {
                const { ProtectedHomeRoute } = await import('@/app/routes/protected-home-route');

                return ProtectedHomeRoute;
              },
            },

            handle: {
              title: 'Application',
              description: 'Authenticated application home.',
              requiresAuth: true,
            } satisfies AppRouteHandle,
          },
        ],
      },

      {
        path: '*',
        Component: NotFoundRoute,

        handle: {
          title: 'Page not found',
        } satisfies AppRouteHandle,
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
