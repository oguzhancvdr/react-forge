import type { PropsWithChildren, ReactNode } from 'react';

import type { AccessRequirement } from './access';
import { useAuthorization } from './authorization-context';

type AuthorizationProps = PropsWithChildren<
  AccessRequirement & {
    fallback?: ReactNode;
  }
>;

export function Authorization({
  allowedRoles,
  children,
  fallback = null,
  permissionMode,
  requiredPermissions,
}: AuthorizationProps) {
  const { checkAccess } = useAuthorization();

  const isAllowed = checkAccess({
    allowedRoles,
    permissionMode,
    requiredPermissions,
  });

  return isAllowed ? children : fallback;
}
