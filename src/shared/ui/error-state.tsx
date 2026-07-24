import { type ReactNode, useId } from 'react';

import { Button } from '@/shared/ui/button';

export type ErrorStateProps = {
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryAction?: ReactNode;
  title?: string;
};

export function ErrorState({
  message = 'The requested content could not be loaded.',
  onRetry,
  retryLabel = 'Try again',
  secondaryAction,
  title = 'Something went wrong',
}: ErrorStateProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="card error-state" role="alert">
      <header>
        <h1 id={titleId}>{title}</h1>
      </header>

      <p>{message}</p>

      {onRetry || secondaryAction ? (
        <footer className="error-state__actions">
          {onRetry ? (
            <Button onClick={onRetry} type="button">
              {retryLabel}
            </Button>
          ) : null}

          {secondaryAction}
        </footer>
      ) : null}
    </section>
  );
}
