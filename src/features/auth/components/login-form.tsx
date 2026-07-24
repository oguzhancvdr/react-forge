import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import {
  loginCredentialsSchema,
  type LoginCredentials,
  type LoginFormInput,
} from '@/features/auth/schemas/login-schema';
import { isApiError } from '@/shared/api/api-error';
import { Field } from '@/shared/forms/field';
import { FormError } from '@/shared/forms/form-error';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { authQueryKeys } from '@/features/auth/api/auth-query-keys';

import { loginMutationOptions } from '@/features/auth/api/login-mutation-options';

type LoginFormProps = {
  redirectTo: string;
};

function getLoginErrorMessage(error: unknown): string {
  if (!isApiError(error)) {
    return 'An unexpected error occurred.';
  }

  if (error.status === 0) {
    return 'The authentication server could not be reached.';
  }

  if (error.status === 401) {
    return 'The username or password is incorrect.';
  }

  if (error.status === 429) {
    return 'Too many attempts. Please try again later.';
  }

  if (error.status >= 500) {
    return 'The authentication service is temporarily unavailable.';
  }

  return 'Sign-in could not be completed.';
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const loginMutation = useMutation(loginMutationOptions);

  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginFormInput, unknown, LoginCredentials>({
    defaultValues: {
      password: '',
      username: '',
    },

    mode: 'onSubmit',
    reValidateMode: 'onChange',
    resolver: zodResolver(loginCredentialsSchema),

    shouldFocusError: true,
  });

  const isPending = isSubmitting || loginMutation.isPending;

  async function handleValidSubmit(credentials: LoginCredentials): Promise<void> {
    clearErrors('root.server');
    loginMutation.reset();

    try {
      const user = await loginMutation.mutateAsync(credentials);

      await queryClient.cancelQueries();

      // Remove anonymous or previous-user data.
      queryClient.removeQueries();

      queryClient.setQueryData(authQueryKeys.currentUser(), user);

      navigate(redirectTo, {
        replace: true,
      });
    } catch (error) {
      setError('root.server', {
        message: getLoginErrorMessage(error),
        type: 'server',
      });
    }
  }

  function clearServerError(): void {
    clearErrors('root.server');
  }

  return (
    <form
      aria-busy={isPending}
      className="form-stack"
      noValidate
      onSubmit={handleSubmit(handleValidSubmit)}
    >
      <fieldset className="form-fieldset" disabled={isPending}>
        <Field error={errors.username?.message} id="username" label="Username" required>
          {({ describedBy }) => (
            <Input
              {...register('username', {
                onChange: clearServerError,
              })}
              aria-describedby={describedBy}
              aria-invalid={errors.username ? true : undefined}
              autoComplete="username"
              id="username"
              required
              type="text"
            />
          )}
        </Field>

        <Field error={errors.password?.message} id="password" label="Password" required>
          {({ describedBy }) => (
            <Input
              {...register('password', {
                onChange: clearServerError,
              })}
              aria-describedby={describedBy}
              aria-invalid={errors.password ? true : undefined}
              autoComplete="current-password"
              id="password"
              required
              type="password"
            />
          )}
        </Field>

        <FormError>{errors.root?.server?.message}</FormError>

        <div className="form-actions">
          <Button aria-busy={isPending} disabled={isPending} type="submit">
            {isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
