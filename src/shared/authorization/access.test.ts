import { describe, expect, it } from 'vitest';

import { canAccess } from './access';

const subject = {
  permissions: ['resource:view', 'resource:manage'],

  roles: ['MEMBER'],
};

describe('canAccess', () => {
  it('allows access without requirements', () => {
    expect(canAccess(subject, {})).toBe(true);
  });

  it('allows a matching role', () => {
    expect(
      canAccess(subject, {
        allowedRoles: ['ADMIN', 'MEMBER'],
      }),
    ).toBe(true);
  });

  it('rejects a missing role', () => {
    expect(
      canAccess(subject, {
        allowedRoles: ['ADMIN'],
      }),
    ).toBe(false);
  });

  it('requires every permission by default', () => {
    expect(
      canAccess(subject, {
        requiredPermissions: ['resource:view', 'resource:manage'],
      }),
    ).toBe(true);

    expect(
      canAccess(subject, {
        requiredPermissions: ['resource:view', 'resource:edit'],
      }),
    ).toBe(false);
  });

  it('supports any-permission mode', () => {
    expect(
      canAccess(subject, {
        permissionMode: 'any',

        requiredPermissions: ['resource:edit', 'resource:view'],
      }),
    ).toBe(true);
  });

  it('requires both role and permission checks', () => {
    expect(
      canAccess(subject, {
        allowedRoles: ['ADMIN'],

        requiredPermissions: ['resource:view'],
      }),
    ).toBe(false);
  });
});
