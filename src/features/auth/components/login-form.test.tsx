import { http, HttpResponse } from 'msw';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { authQueryKeys } from '@/features/auth/api/auth-query-keys';
import { LoginForm } from '@/features/auth/components/login-form';
import { renderWithProviders } from '@/test/render';
import { server } from '@/test/msw/server';

describe('LoginForm', () => {
  it('logs in and stores the current user', async () => {
    let submittedBody: unknown;

    server.use(
      http.post('*/api/auth/login', async ({ request }) => {
        submittedBody = await request.json();

        return HttpResponse.json({
          displayName: 'Template User',
          id: '1',
        });
      }),
    );

    const router = createMemoryRouter(
      [
        {
          path: '/login',

          element: <LoginForm redirectTo="/app" />,
        },

        {
          path: '/app',

          element: <h1>Application</h1>,
        },
      ],
      {
        initialEntries: ['/login'],
      },
    );

    const { queryClient, user } = renderWithProviders(<RouterProvider router={router} />);

    await user.type(screen.getByLabelText(/Username/i), ' admin ');

    await user.type(screen.getByLabelText(/Password/i), 'secret');

    await user.click(
      screen.getByRole('button', {
        name: 'Sign in',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Application',
      }),
    ).toBeInTheDocument();

    expect(submittedBody).toEqual({
      password: 'secret',
      username: 'admin',
    });

    expect(queryClient.getQueryData(authQueryKeys.currentUser())).toEqual({
      displayName: 'Template User',
      id: '1',
      permissions: [],
      roles: [],
    });
  });

  it('shows validation errors without sending a request', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/login',

          element: <LoginForm redirectTo="/app" />,
        },
      ],
      {
        initialEntries: ['/login'],
      },
    );

    const { user } = renderWithProviders(<RouterProvider router={router} />);

    await user.click(
      screen.getByRole('button', {
        name: 'Sign in',
      }),
    );

    expect(await screen.findByText('Username is required.')).toBeInTheDocument();

    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });
});
