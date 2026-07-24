Update `src/shared/README.md`:

```md
# Shared

Application-independent reusable code lives in this directory.

Examples:

- API infrastructure
- Configuration
- Generic hooks
- Shared UI primitives
- Shared TypeScript types
- Utility functions

## Dependency rules

- Shared code may import other shared code.
- Shared code may import external packages.
- Shared code must not import from `@/features`.
- Shared code must not import from `@/app`.
- Business-specific logic does not belong in `shared`.
```
