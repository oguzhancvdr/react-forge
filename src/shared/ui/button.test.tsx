import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './button';

describe('Button', () => {
  it('uses button as its safe default type', () => {
    render(<Button>Save</Button>);

    expect(
      screen.getByRole('button', {
        name: 'Save',
      }),
    ).toHaveAttribute('type', 'button');
  });

  it('calls the click handler', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Save</Button>);

    await user.click(
      screen.getByRole('button', {
        name: 'Save',
      }),
    );

    expect(handleClick).toHaveBeenCalledOnce();
  });
});
