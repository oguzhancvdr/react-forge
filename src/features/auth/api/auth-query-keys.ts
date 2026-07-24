const authRootKey = ['auth'] as const;

export const authQueryKeys = {
  all: authRootKey,

  currentUser: () => [...authRootKey, 'current-user'] as const,
};
