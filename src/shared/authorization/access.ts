export type AuthorizationSubject = {
  permissions: readonly string[];
  roles: readonly string[];
};

export type PermissionMode = 'all' | 'any';

export type AccessRequirement = {
  allowedRoles?: readonly string[];
  permissionMode?: PermissionMode;
  requiredPermissions?: readonly string[];
};

function hasAllowedRole(
  subject: AuthorizationSubject,
  allowedRoles: readonly string[] | undefined,
): boolean {
  if (!allowedRoles?.length) {
    return true;
  }

  return allowedRoles.some((role) => subject.roles.includes(role));
}

function hasRequiredPermissions(
  subject: AuthorizationSubject,
  requiredPermissions: readonly string[] | undefined,
  permissionMode: PermissionMode,
): boolean {
  if (!requiredPermissions?.length) {
    return true;
  }

  if (permissionMode === 'any') {
    return requiredPermissions.some((permission) => subject.permissions.includes(permission));
  }

  return requiredPermissions.every((permission) => subject.permissions.includes(permission));
}

export function canAccess(subject: AuthorizationSubject, requirement: AccessRequirement): boolean {
  return (
    hasAllowedRole(subject, requirement.allowedRoles) &&
    hasRequiredPermissions(
      subject,
      requirement.requiredPermissions,
      requirement.permissionMode ?? 'all',
    )
  );
}
