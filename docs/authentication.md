## Local mock authentication

The application uses the backend authentication endpoints described below by default. For local UI development without a backend, enable the built-in mock auth provider in `.env.local`:

```dotenv
VITE_AUTH_MODE=mock
VITE_DEV_AUTH_USERNAME=username
VITE_DEV_AUTH_PASSWORD=password
```

Mock auth stores the signed-in developer user in browser local storage, so protected routes and page refreshes work locally. Do not enable mock auth in a production build.

# Authentication contract

This template assumes that the backend owns the authenticated session through a cookie. The frontend does not persist credentials.

## Endpoints

| Purpose      | Request                 | Expected behavior                                                                    |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------ |
| Current user | `GET /api/auth/me`      | Returns the authenticated user; `401` means unauthenticated.                         |
| Login        | `POST /api/auth/login`  | Validates the configured login schema and returns the authenticated user.            |
| Logout       | `POST /api/auth/logout` | Invalidates the backend session and clears the client-side authenticated-user state. |

The API base URL is `VITE_API_URL`, which defaults to `/api`. Requests use `credentials: 'include'`.

## Cross-origin APIs

When `VITE_API_URL` points to another origin, configure the backend explicitly for the frontend origin, credentialed CORS requests, and an appropriate cookie policy. Cookie `SameSite` and `Secure` attributes, plus CSRF protection, are backend responsibilities. This template does not implement those protections by itself.

## Adapt for your project

Update these files to match the backend contract and project needs:

- `src/features/auth/api/`
- `src/features/auth/schemas/authenticated-user-schema.ts`
- `src/features/auth/schemas/login-schema.ts`
- `src/shared/api/api-client.ts`
- `src/app/routing/auth-middleware.ts`

The template does not automatically implement JWT storage, OAuth, OpenID Connect, SAML, refresh-token rotation, or third-party identity-provider SDKs.
