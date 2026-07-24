import { Outlet, ScrollRestoration, useNavigation } from 'react-router';

import { RouteMetadata } from '@/app/routing/route-metadata';

export function RootLayout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  return (
    <>
      <RouteMetadata />

      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {isNavigating ? (
        <div aria-live="polite" className="route-progress">
          <progress aria-label="Loading page" />

          <span className="visually-hidden">Loading page</span>
        </div>
      ) : null}

      <Outlet />

      <ScrollRestoration />
    </>
  );
}
