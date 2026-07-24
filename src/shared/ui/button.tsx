import type { ComponentProps } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonAppearance = 'solid' | 'outline' | 'ghost';
export type ButtonSize = 'small' | 'medium' | 'large';

export type ButtonProps = ComponentProps<'button'> & {
  appearance?: ButtonAppearance;
  size?: ButtonSize;
  variant?: ButtonVariant;
};

function joinClassNames(...classNames: Array<string | false | null | undefined>): string {
  return classNames.filter(Boolean).join(' ');
}

export function Button({
  appearance = 'solid',
  className,
  size = 'medium',
  type = 'button',
  variant = 'primary',
  ...buttonProps
}: ButtonProps) {
  const resolvedClassName = joinClassNames(
    appearance !== 'solid' && appearance,
    size !== 'medium' && size,
    className,
  );

  return (
    <button
      {...buttonProps}
      className={resolvedClassName || undefined}
      data-variant={variant === 'primary' ? undefined : variant}
      type={type}
    />
  );
}
