import { Link } from 'react-router';

import { paths } from '@/app/routing/paths';

export function NotFoundRoute() {
  return (
    <main className="page-shell" id="main-content">
      <article className="card page-card">
        <header>
          <p className="text-light">404</p>

          <h1>Page not found</h1>
        </header>

        <p>The page may have been removed, renamed, or never existed.</p>

        <footer className="page-actions">
          <Link to={paths.home}>Return home</Link>
        </footer>
      </article>
    </main>
  );
}
