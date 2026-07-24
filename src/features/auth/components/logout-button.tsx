import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { logoutMutationOptions } from '@/features/auth/api/logout-mutation-options';
import { isApiError } from '@/shared/api/api-error';
import { Button } from '@/shared/ui/button';

type LogoutButtonProps = {
  redirectTo: string;
};

function getLogoutErrorMessage(error: unknown): string {
  if (isApiError(error) && error.status === 0) {
    return 'The server could not be reached.';
  }

  return 'Sign-out could not be completed.';
}

export function LogoutButton({ redirectTo }: LogoutButtonProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    ...logoutMutationOptions,

    async onSuccess() {
      await queryClient.cancelQueries();

      queryClient.clear();

      navigate(redirectTo, {
        replace: true,
      });
    },
  });

  return (
    <div>
      <Button
        appearance="ghost"
        aria-busy={logoutMutation.isPending}
        disabled={logoutMutation.isPending}
        onClick={() => {
          logoutMutation.mutate();
        }}
        type="button"
      >
        {logoutMutation.isPending ? 'Signing out…' : 'Sign out'}
      </Button>

      {logoutMutation.isError ? (
        <span aria-live="polite" role="alert">
          {getLogoutErrorMessage(logoutMutation.error)}
        </span>
      ) : null}
    </div>
  );
}
