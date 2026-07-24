import type { ComponentPropsWithRef } from 'react';

export type InputProps = ComponentPropsWithRef<'input'>;

export function Input({ className, ...props }: InputProps) {
  const classes = ['form-input', className].filter(Boolean).join(' ');

  return <input className={classes} {...props} />;
}
