import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ReactElement, ReactNode } from 'react';

import { createTestQueryClient } from './create-test-query-client';

type ExtendedRenderOptions = Omit<RenderOptions, 'wrapper'> & {
  queryClient?: QueryClient;
};

type ExtendedRenderResult = RenderResult & {
  queryClient: QueryClient;
  user: UserEvent;
};

export function renderWithProviders(
  ui: ReactElement,
  options: ExtendedRenderOptions = {},
): ExtendedRenderResult {
  const {
    queryClient = createTestQueryClient(),

    ...renderOptions
  } = options;

  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return {
    ...render(ui, {
      wrapper: Wrapper,
      ...renderOptions,
    }),

    queryClient,

    user: userEvent.setup(),
  };
}
