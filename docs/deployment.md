# CI and Deployment

This project is a static React single-page application built with Vite and Bun.

The production build is generated in the `dist` directory and can be hosted by a static hosting service, CDN, reverse proxy, Kubernetes ingress, or web server such as Nginx.

## Continuous Integration

The CI workflow is located at:

```text
.github/workflows/ci.yml
```

It runs when:

- A commit is pushed to `main`.
- A pull request is opened or updated.

The workflow should:

1. Check out the repository.
2. Install the required Node.js version.
3. Install Bun.
4. Create the CI environment file.
5. Install dependencies using the lockfile.
6. Run the complete verification pipeline.

Example workflow:

```yaml
name: CI

on:
  push:
    branches:
      - main
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    name: Verify application
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version-file: .node-version

      - name: Setup Bun
        uses: oven-sh/setup-bun@v2
        with:
          bun-version: 1.3.14

      - name: Create environment file
        run: cp .env.example .env.local

      - name: Install dependencies
        run: bun install --frozen-lockfile

      - name: Verify application
        run: bun run verify
```

The workflow file itself must remain in `.github/workflows`. This document only explains its purpose and expected behavior.

## Verification Pipeline

Before deployment, run:

```bash
bun run verify
```

The verification command should execute:

- Formatting validation
- Linting
- Type checking
- Dependency-boundary validation
- Unit and integration tests
- Production build
- Bundle-size validation
- Source security scanning

Example scripts:

```json
{
  "scripts": {
    "check": "bun run format:check && bun run lint && bun run typecheck && bun run architecture:check && bun run test:run",
    "build:check": "bun run build && bun run bundle:check",
    "security:scan": "node scripts/check-source-security.mjs",
    "verify": "bun run check && bun run build:check && bun run security:scan"
  }
}
```

Dependency auditing may be run separately when registry authentication is available:

```bash
bun run security:audit:prod
```

Registry availability should not block normal local verification.

## Production Build

Install dependencies using the committed lockfile:

```bash
bun install --frozen-lockfile
```

Run the production verification:

```bash
bun run verify
```

The production files are generated in:

```text
dist/
```

Typical output:

```text
dist/
├── .vite/
│   ├── license.md
│   └── manifest.json
├── assets/
│   ├── index-[hash].css
│   ├── index-[hash].js
│   └── route-[hash].js
└── index.html
```

Deploy the contents of `dist`, not the source directory.

## Environment Configuration

Create production environment configuration before running the build.

Example:

```env
VITE_API_URL=https://api.example.com
```

All environment variables beginning with `VITE_` are included in the browser bundle and are public.

Safe examples:

```text
VITE_API_URL
VITE_APP_NAME
VITE_RELEASE
VITE_ENVIRONMENT
```

Never use Vite environment variables for:

```text
Database passwords
JWT signing secrets
OAuth client secrets
Private API keys
Encryption keys
Backend access tokens
```

Environment validation confirms that configuration has the expected format. It does not make browser configuration private.

## Local Production Preview

Build the application:

```bash
bun run build
```

Start the Vite preview server:

```bash
bunx vite preview
```

Test these routes:

```text
/
/login
/app
/an-invalid-route
```

Refresh the browser while directly visiting `/login` and `/app`.

The application should continue loading instead of returning a server-side 404.

Vite preview is for local verification only. It is not intended to be the production server.

## SPA Fallback

React Router handles application routes in the browser.

The hosting server must return `index.html` for requests that:

- Do not match a physical file.
- Represent an application route.

Examples:

```text
/
/login
/app
/app/settings
```

Without SPA fallback, opening or refreshing a nested route may return a server-side `404 Not Found`.

Static assets must still return a real 404 when they do not exist.

Correct behavior:

```text
/app/settings
→ index.html

/assets/missing-file.js
→ 404
```

## Nginx Example

Example Nginx configuration:

```nginx
server {
    listen 80;
    server_name example.com;

    root /var/www/frontend/dist;
    index index.html;

    location /assets/ {
        try_files $uri =404;

        add_header Cache-Control \
            "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;

        add_header Cache-Control "no-cache";
    }
}
```

The important SPA fallback rule is:

```nginx
try_files $uri $uri/ /index.html;
```

When HTTPS is terminated by another service, such as a load balancer or ingress controller, Nginx may only need to serve the static application internally.

## Cache Control

### Hashed assets

Vite-generated JavaScript, CSS, fonts, and images normally contain content hashes.

Use long-term caching:

```http
Cache-Control: public, max-age=31536000, immutable
```

Example:

```text
/assets/index-a8f31c2.js
```

When the file content changes, Vite generates a new filename.

### Application entry point

Do not cache `index.html` permanently:

```http
Cache-Control: no-cache
```

The browser may store the file but must revalidate it before reuse.

This allows users to receive references to the latest hashed assets after deployment.

### Authenticated API responses

Sensitive or user-specific responses should generally use:

```http
Cache-Control: no-store
```

This must be configured by the backend API.

Do not apply `no-store` to hashed static assets because it disables efficient browser caching.

## Content Security Policy

Content Security Policy must be configured by the production server, CDN, reverse proxy, or ingress.

Start in report-only mode:

```http
Content-Security-Policy-Report-Only:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self';
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'none';
  form-action 'self';
```

After confirming that required application behavior is not blocked, enforce the policy:

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self';
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'none';
  form-action 'self';
```

When the API uses another origin, add it explicitly:

```http
connect-src 'self' https://api.example.com;
```

Avoid broad rules such as:

```http
default-src *
script-src *
script-src 'unsafe-eval'
```

Every external origin should be intentional and reviewed.

## Recommended Security Headers

Configure:

```http
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY
X-XSS-Protection: 0
```

`frame-ancestors 'none'` in the Content Security Policy is the primary clickjacking protection.

`X-Frame-Options: DENY` may remain as a compatibility fallback.

## HTTPS and HSTS

Production applications must use HTTPS.

After HTTPS works correctly for the main domain and every relevant subdomain, HSTS may be enabled:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

Do not enable a long-duration HSTS policy before confirming HTTPS support for all included subdomains.

Incorrect HSTS configuration can make affected domains inaccessible.

## Authentication Cookies

Authentication cookies must be issued by the backend.

Recommended attributes:

```text
HttpOnly
Secure
SameSite=Lax or SameSite=Strict
Path=/
```

`HttpOnly` prevents frontend JavaScript from reading the cookie.

`Secure` ensures the cookie is sent only through HTTPS in production.

Authentication credentials must not be stored in:

```text
localStorage
sessionStorage
IndexedDB
URL parameters
Persisted React state
```

This includes:

```text
Access tokens
Refresh tokens
Passwords
Session identifiers
Private keys
```

Browser storage may still be used for harmless interface preferences, such as theme, language, table density, or dismissed informational messages.

## Cross-Origin Requests

When the frontend and API use different origins, the backend must explicitly allow the frontend origin.

Example:

```http
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
```

Do not combine credentialed requests with a wildcard origin:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
```

Cookie-based requests require an explicit allowed origin.

During development, a Vite proxy is preferred when practical:

```ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      secure: false,
    },
  },
},
```

## Unsafe HTML

Do not render untrusted content with `dangerouslySetInnerHTML`.

Unsafe example:

```tsx
<div
  dangerouslySetInnerHTML={{
    __html: serverContent,
  }}
/>
```

A feature that renders server-provided HTML must define:

- Sanitization rules
- Allowed elements
- Allowed attributes
- Safe URL protocols
- Script removal
- Event-handler removal
- Image-source restrictions
- Link behavior
- Malicious-input tests
- Content Security Policy compatibility

The project source-security script should reject direct unsafe HTML rendering unless an explicitly reviewed boundary is introduced.

## Redirect Safety

Values from query parameters, browser storage, backend responses, or `postMessage` events must not be used directly as navigation destinations.

Use the application’s redirect-validation utility:

```ts
const redirectTo = getSafeRedirectTo(searchParams.get('redirectTo'));
```

Reject:

```text
https://malicious.example
//malicious.example
javascript:alert(1)
\malicious.example
```

Permit only validated internal application paths.

## Source Maps

Public production source maps are disabled by default:

```ts
build: {
  sourcemap: false,
},
```

When an error-reporting platform requires source maps:

1. Generate them during CI.
2. Upload them privately to the reporting provider.
3. Remove them from the deployment artifact.
4. Confirm that `.map` files are not publicly accessible.

## Bundle Validation

Production builds must satisfy the configured bundle budgets:

```bash
bun run build:check
```

Inspect generated chunks through:

```text
dist/.vite/manifest.json
```

Lazy-loaded routes should remain separate dynamic entries.

Do not add manual chunk configuration unless bundle inspection shows a measurable problem.

## Rollback Strategy

Every production deployment should support rollback to a known working build.

Recommended approach:

1. Keep immutable build artifacts for each release.
2. Associate each artifact with a commit or release identifier.
3. Deploy using an atomic release switch.
4. Preserve the previous successful release.
5. Roll back by switching traffic to the previous artifact.

Do not rebuild an older commit during an emergency rollback when the exact previously deployed artifact is available.

## Deployment Checklist

Before deployment:

- `bun install --frozen-lockfile` succeeds.
- `bun run verify` passes.
- Unit and integration tests pass.
- Type checking passes.
- Architecture validation passes.
- The production build succeeds.
- Bundle-size budgets pass.
- Source-security scanning passes.
- Production environment variables are configured.
- No secrets exist in `VITE_*` variables.
- `dist` contains the expected application files.
- Lazy routes remain separate build chunks.
- Public production source maps are disabled.
- HTTPS is enabled.
- SPA fallback is configured.
- Static assets return a real 404 when missing.
- Hashed assets use immutable caching.
- `index.html` is revalidated.
- Sensitive API responses use appropriate cache headers.
- Authentication cookies use secure attributes.
- Credentialed CORS uses an explicit origin.
- Content Security Policy has been tested.
- Required external origins are explicitly allowed.
- Unsafe HTML rendering has been reviewed.
- Redirect destinations are validated.
- A rollback path is available.

## Post-Deployment Verification

After deployment:

1. Open the application root.
2. Open a public route directly.
3. Open a protected route directly.
4. Refresh on a nested route.
5. Confirm the login redirect works.
6. Confirm API requests reach the production backend.
7. Confirm hashed assets load successfully.
8. Confirm missing assets return 404.
9. Confirm `index.html` is not cached permanently.
10. Confirm security headers are present.
11. Confirm no source-map files are publicly accessible.
12. Confirm the previous release can still be restored.
