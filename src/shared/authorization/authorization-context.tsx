import { createContext, type PropsWithChildren, useContext } from 'react';

import { canAccess, type AccessRequirement, type AuthorizationSubject } from './access';

type AuthorizationContextValue = {
  checkAccess(requirement: AccessRequirement): boolean;

  subject: AuthorizationSubject;
};

const AuthorizationContext = createContext<AuthorizationContextValue | null>(null);

type AuthorizationProviderProps = PropsWithChildren<{
  subject: AuthorizationSubject;
}>;

export function AuthorizationProvider({ children, subject }: AuthorizationProviderProps) {
  const value: AuthorizationContextValue = {
    subject,

    checkAccess(requirement) {
      return canAccess(subject, requirement);
    },
  };

  return <AuthorizationContext.Provider value={value}>{children}</AuthorizationContext.Provider>;
}

export function useAuthorization(): AuthorizationContextValue {
  const context = useContext(AuthorizationContext);

  if (!context) {
    throw new Error('useAuthorization must be used inside AuthorizationProvider.');
  }

  return context;
}
