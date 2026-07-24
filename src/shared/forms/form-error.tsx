import type { ReactNode } from 'react';

export type FormErrorProps = {
  children?: ReactNode;
};

export function FormError({ children }: FormErrorProps) {
  if (!children) {
    return null;
  }

  return (
    <div aria-live="polite" className="form-error" role="alert">
      {children}
    </div>
  );
}
