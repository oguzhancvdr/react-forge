import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Authorization } from './authorization';
import { AuthorizationProvider } from './authorization-context';
import { renderWithProviders } from '@/test/render';

describe('Authorization', () => {
  it('renders its children when access is allowed', () => {
    renderWithProviders(
      <AuthorizationProvider subject={{ permissions: ['resource:view'], roles: ['MEMBER'] }}>
        <Authorization requiredPermissions={['resource:view']}>
          <span>Allowed content</span>
        </Authorization>
      </AuthorizationProvider>,
    );

    expect(screen.getByText('Allowed content')).toBeInTheDocument();
  });

  it('renders its fallback when access is denied', () => {
    renderWithProviders(
      <AuthorizationProvider subject={{ permissions: [], roles: [] }}>
        <Authorization
          fallback={<span>Access denied</span>}
          requiredPermissions={['resource:view']}
        >
          <span>Allowed content</span>
        </Authorization>
      </AuthorizationProvider>,
    );

    expect(screen.getByText('Access denied')).toBeInTheDocument();
    expect(screen.queryByText('Allowed content')).not.toBeInTheDocument();
  });
});
