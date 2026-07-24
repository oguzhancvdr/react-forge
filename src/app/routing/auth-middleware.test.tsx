import { http, HttpResponse } from 'msw';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { requireAuthenticatedUser } from '@/app/routing/auth-middleware';
import { server } from '@/test/msw/server';

describe('requireAuthenticatedUser', () => {
  it('redirects an unauthenticated user to login', async () => {
    server.use(
      http.get('*/api/auth/me', () => {
        return new HttpResponse(null, {
          status: 401,
        });
      }),
    );

    const router = createMemoryRouter(
      [
        {
          path: '/login',

          element: <h1>Sign in</h1>,
        },

        {
          path: '/app',

          middleware: [requireAuthenticatedUser],

          element: <h1>Private application</h1>,
        },
      ],
      {
        initialEntries: ['/app'],
      },
    );

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: 'Sign in',
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });

    expect(router.state.location.search).toBe('?redirectTo=%2Fapp');
  });

  it('allows an authenticated user to continue', async () => {
    server.use(
      http.get('*/api/auth/me', () => {
        return HttpResponse.json({
          displayName: 'Admin User',
          id: '1',
        });
      }),
    );

    const router = createMemoryRouter(
      [
        {
          path: '/login',

          element: <h1>Sign in</h1>,
        },

        {
          path: '/app',

          middleware: [requireAuthenticatedUser],

          element: <h1>Private application</h1>,
        },
      ],
      {
        initialEntries: ['/app'],
      },
    );

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: 'Private application',
      }),
    ).toBeInTheDocument();

    expect(router.state.location.pathname).toBe('/app');
  });
});
