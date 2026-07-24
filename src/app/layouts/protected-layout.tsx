import {
  Link,
  NavLink,
  Outlet,
  useLoaderData,
  type LoaderFunctionArgs,
  type NavLinkRenderProps,
} from 'react-router';
import { LogoutButton } from '@/features/auth/components/logout-button';
import { authenticatedUserContext } from '@/app/routing/auth-middleware';
import { paths } from '@/app/routing/paths';
import { AuthorizationProvider } from '@/shared/authorization/authorization-context';

export function protectedLayoutLoader({ context }: LoaderFunctionArgs) {
  return {
    user: context.get(authenticatedUserContext),
  };
}

function getNavigationClassName({ isActive, isPending }: NavLinkRenderProps): string {
  return ['app-navigation__link', isActive && 'is-active', isPending && 'is-pending']
    .filter(Boolean)
    .join(' ');
}

export function ProtectedLayout() {
  const { user } = useLoaderData<typeof protectedLayoutLoader>();

  return (
    <AuthorizationProvider
      subject={{
        permissions: user.permissions,
        roles: user.roles,
      }}
    >
      <div className="protected-layout">
        <header className="app-header">
          <Link className="app-brand" to={paths.app.root}>
            Frontend Template
          </Link>
          <nav aria-label="Primary navigation" className="app-navigation">
            <NavLink className={getNavigationClassName} end to={paths.app.root}>
              Application
            </NavLink>
          </nav>
          <div className="app-user-menu">
            <span className="app-user">{user.displayName}</span>
            <LogoutButton redirectTo={paths.login} />{' '}
          </div>{' '}
        </header>

        <main className="app-content" id="main-content">
          <Outlet />
        </main>
      </div>
    </AuthorizationProvider>
  );
}
