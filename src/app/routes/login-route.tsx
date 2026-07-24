import { Link, useSearchParams } from 'react-router';

import { getSafeRedirectTo } from '@/app/routing/safe-redirect';
import { LoginForm } from '@/features/auth/components/login-form';

export function LoginRoute() {
  const [searchParams] = useSearchParams();

  const redirectTo = getSafeRedirectTo(searchParams.get('redirectTo'));

  return (
    <main className="page-shell" id="main-content">
      <article className="card page-card">
        <header>
          <p className="text-light">Authentication</p>
          <h1>Sign in</h1>
        </header>

        <LoginForm redirectTo={redirectTo} />

        <footer className="page-actions">
          <Link to="/">Return home</Link>
        </footer>
      </article>
    </main>
  );
}
