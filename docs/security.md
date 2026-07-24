# Deployment Security

The frontend produces static files. Production security headers must be configured by the web server, reverse proxy, CDN, Kubernetes ingress, or hosting platform.

They are not configured inside React components.

## Content Security Policy

Start with report-only mode so violations can be inspected without breaking the application:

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

After verifying that the policy does not block required application behavior, enforce it:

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

When the backend API uses another origin, add it explicitly:

```http
connect-src 'self' https://api.example.com;
```

Avoid broad policies such as:

```http
default-src *
script-src *
script-src 'unsafe-eval'
```

Any required external domain must be added explicitly and reviewed.

## Recommended Security Headers

```http
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY
X-XSS-Protection: 0
```

`frame-ancestors 'none'` in the Content Security Policy is the primary protection against framing and clickjacking.

`X-Frame-Options: DENY` may remain as a compatibility fallback.

## HTTPS and HSTS

Production applications must use HTTPS.

After HTTPS works correctly for the main domain and all included subdomains, consider:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

Do not enable a long-duration HSTS configuration before confirming that every included subdomain supports HTTPS correctly.

A bad HSTS configuration can make affected domains inaccessible.

## Cache Control

Hashed JavaScript, CSS, fonts, and images may use long-term caching:

```http
Cache-Control: public, max-age=31536000, immutable
```

The application HTML entry point should not be cached permanently:

```http
Cache-Control: no-cache
```

Authenticated or sensitive API responses should generally use:

```http
Cache-Control: no-store
```

Do not apply `no-store` to hashed static assets because it prevents efficient browser caching.

## Authentication Cookies

Authentication cookies must be created and controlled by the backend.

Recommended cookie attributes:

```text
HttpOnly
Secure
SameSite=Lax or SameSite=Strict
Path=/
```

Use `Secure` in production so the cookie is transmitted only over HTTPS.

Use `HttpOnly` so frontend JavaScript cannot read the authentication cookie.

The frontend must not store authentication credentials in:

```text
localStorage
sessionStorage
URL query parameters
React state persisted to disk
IndexedDB
```

This includes:

```text
Access tokens
Refresh tokens
Passwords
Session identifiers
Private API keys
```

## Cross-Origin Requests

When the frontend and backend use different origins, the backend must explicitly allow the frontend origin.

Example:

```http
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
```

Do not use this combination:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
```

Credentialed requests require an explicit allowed origin.

Development environments should prefer a Vite proxy when practical so browser requests remain same-origin.

## Environment Variables

All variables beginning with `VITE_` are exposed to browser code and included in the frontend bundle.

Safe examples:

```text
VITE_API_URL
VITE_APP_NAME
VITE_RELEASE
VITE_ENVIRONMENT
```

Never store secrets in Vite environment variables.

Unsafe examples:

```text
VITE_DATABASE_PASSWORD
VITE_JWT_SECRET
VITE_PRIVATE_API_KEY
VITE_CLIENT_SECRET
VITE_SIGNING_KEY
```

Environment validation checks the shape of a value. It does not make the value private.

## Rendering HTML

Do not use `dangerouslySetInnerHTML` with untrusted content.

Unsafe example:

```tsx
<div
  dangerouslySetInnerHTML={{
    __html: serverContent,
  }}
/>
```

A feature that renders rich text or server-provided HTML must have an explicit security boundary.

That boundary must define:

- HTML sanitization
- allowed elements
- allowed attributes
- safe URL protocols
- link behavior
- image source restrictions
- script and event-handler removal
- tests for malicious markup
- compatibility with the Content Security Policy

Do not create a generic shared HTML renderer before these requirements are defined.

## Redirect Safety

Values read from query parameters, storage, backend responses, or browser messages must not be used directly as navigation destinations.

Use the project’s safe redirect utility:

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

## Browser Storage

Browser storage may be used for non-sensitive user-interface preferences.

Acceptable examples:

```text
Theme preference
Table density
Dismissed informational message
Language preference
```

Do not treat browser storage as a trusted authorization source.

A user can read and modify all values stored by frontend JavaScript.

Permissions and access rules must always be validated by the backend.

## API Responses

Do not display raw backend errors directly to users.

Avoid exposing:

```text
Stack traces
Database errors
Internal URLs
Server file paths
SQL messages
Sensitive response bodies
```

The frontend should convert backend failures into safe user-facing messages while reporting technical details through the observability layer.

## Source Maps

Public production source maps are disabled by default.

When an error-monitoring provider requires source maps:

1. Generate source maps during the build.
2. Upload them privately to the monitoring provider.
3. Remove them from the deployment artifact.
4. Verify that `.map` files are not publicly accessible.

## Third-Party Scripts

Every third-party browser script must be reviewed.

Document:

- why it is required
- which domains it contacts
- what data it receives
- whether it uses cookies
- whether it blocks application startup
- which Content Security Policy entries it requires

Never place private credentials inside third-party browser configuration.

## Dependency Security

Run the dependency audit when registry access and authentication are available:

```bash
bun run security:audit
```

For production dependencies only:

```bash
bun run security:audit:prod
```

Review advisories before upgrading dependencies.

Do not automatically apply breaking dependency updates without understanding their effect on the application.

## Deployment Checklist

Before deploying:

- HTTPS is enabled.
- Production environment variables contain no secrets.
- Public source maps are disabled.
- Content Security Policy has been tested.
- Required external domains are explicitly allowed.
- Security headers are configured.
- Authentication cookies use appropriate attributes.
- Credentialed CORS uses an explicit origin.
- Hashed assets have long-term caching.
- `index.html` does not use immutable caching.
- Sensitive API responses use appropriate cache controls.
- Unsafe HTML rendering has been reviewed.
- Browser storage contains no credentials.
- Redirect destinations are validated.
- Dependency advisories have been reviewed.
- Production verification passes.
