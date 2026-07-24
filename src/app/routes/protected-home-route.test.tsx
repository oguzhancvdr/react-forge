import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { ProtectedHomeRoute } from './protected-home-route';

describe('ProtectedHomeRoute', () => {
  it('renders the authenticated application home', () => {
    renderWithProviders(<ProtectedHomeRoute />);

    expect(screen.getByRole('heading', { name: 'Application' })).toBeInTheDocument();
  });
});
