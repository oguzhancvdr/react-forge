# Initialize a new project

Use this checklist after creating a project from the template.

1. Set the project name in `package.json`, document the project in `README.md`, and update the document title in `index.html`.
2. Configure `VITE_API_URL` in your local environment. Keep secrets out of Vite environment variables.
3. Adapt the login schema, authenticated-user schema, and API calls to the backend contract. See [authentication.md](./authentication.md).
4. Replace the protected home route with project routes and features. Keep feature-specific permissions close to the owning feature.
5. Define authorization roles and permissions for the project, then add route and E2E coverage for them.
6. Review deployment, security, and performance documentation before releasing.

## Verification

Install dependencies with `bun install`, then run:

```bash
bun run verify:full
```

The command formats the repository, runs unit checks, builds the production bundle, scans source security rules, and runs Playwright.
