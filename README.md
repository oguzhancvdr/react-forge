# Frontend Template

A production-ready React and TypeScript starting point with public and protected routes, cookie-session authentication plumbing, authorization utilities, and enforced architectural boundaries.

## Start

```bash
bun install
bun run dev
```

The public route is `/`; the authenticated application home is `/app`.

## Quality checks

```bash
bun run verify:full
```

See [docs/initialization.md](./docs/initialization.md) for adapting a new project, [docs/authentication.md](./docs/authentication.md) for the backend authentication contract, and the deployment, security, and performance guides in `docs/`.
