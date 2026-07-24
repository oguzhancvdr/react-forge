# Features

Business capabilities live in this directory.

## Dependency rules

- A feature may import from `@/shared`.
- A feature may import files inside itself.
- A feature must not import from `@/app`.
- A feature must not import from another sibling feature.
- The application layer composes multiple features.

## Structure

Create only the folders a feature needs:

- `api`
- `assets`
- `components`
- `hooks`
- `stores`
- `types`
- `utils`

Do not create empty folders merely to follow a predefined structure.

## Imports

Import feature files directly.

Preferred:

```ts
import { WelcomeScreen } from '@/features/welcome/components/welcome-screen';
```
