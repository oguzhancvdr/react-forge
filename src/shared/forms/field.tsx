import type { ReactNode } from 'react';

export type FieldRenderProps = {
  describedBy: string | undefined;
};

export type FieldProps = {
  children: (props: FieldRenderProps) => ReactNode;
  description?: ReactNode;
  error?: string;
  id: string;
  label: ReactNode;
  required?: boolean;
};

export function Field({ children, description, error, id, label, required = false }: FieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;

  const errorId = error ? `${id}-error` : undefined;

  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="form-field" data-invalid={error ? '' : undefined}>
      <label className="form-field__label" htmlFor={id}>
        {label}

        {required ? (
          <span aria-hidden="true" className="form-field__required">
            {' *'}
          </span>
        ) : null}
      </label>

      {children({
        describedBy,
      })}

      {description ? (
        <p className="form-field__description" id={descriptionId}>
          {description}
        </p>
      ) : null}

      {error ? (
        <p className="form-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
