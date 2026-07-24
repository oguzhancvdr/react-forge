# Performance

## Build budgets

Production builds must pass:

```bash
bun run build:check
```

Default budgets:

- Maximum JavaScript asset: 500 KB
- Maximum total JavaScript: 1,000 KB
- Maximum CSS asset: 120 KB
- Maximum total CSS: 250 KB

These values are starter budgets, not universal performance targets. Adjust them after measuring the generated template’s production baseline.

Any increase must be intentional and reviewed.

Environment variables can temporarily override the defaults:

```bash
MAX_JS_ASSET_KB=600 \
MAX_TOTAL_JS_KB=1200 \
bun run build:check
```

Supported overrides:

- `MAX_JS_ASSET_KB`
- `MAX_TOTAL_JS_KB`
- `MAX_CSS_ASSET_KB`
- `MAX_TOTAL_CSS_KB`

## Route loading

- Feature routes must use dynamic imports.
- Do not eagerly import lazy route modules into `app/router.tsx`.
- Inspect `dist/.vite/manifest.json` after changing routing.
- Large editors, charts, maps, visualizers, and similar modules should load at their usage boundary.
- Avoid loading protected application modules from public routes.
- Avoid loading feature code globally when only one route requires it.

Example:

```ts
lazy: {
  Component: async () => {
    const { ProtectedHomeRoute } = await import('@/app/routes/protected-home-route');

    return ProtectedHomeRoute;
  },
},
```

Do not replace this with an eager import:

```ts
import { ProtectedHomeRoute } from '@/app/routes/protected-home-route';
```

## Bundle inspection

Build the application:

```bash
bun run build
```

Inspect generated assets:

```bash
bun run bundle:check
```

Inspect the Vite manifest:

```bash
cat dist/.vite/manifest.json
```

The manifest should contain separate dynamic entries for lazy-loaded routes.

Do not add manual chunk configuration until measurements show a concrete problem.

Avoid creating one large generic vendor chunk by default.

## React

- Do not add `React.memo` by default.
- Do not add `useMemo` or `useCallback` without a measured reason.
- Keep state close to where it is used.
- Avoid unnecessary global state.
- Do not store values in state when they can be derived during rendering.
- Avoid effects that only synchronize derived React state.
- Use stable keys for rendered collections.
- Avoid index-based keys when collection order may change.
- Split unusually large components by responsibility, not merely by line count.
- Virtualize only lists proven to cause rendering or DOM pressure.
- Measure before and after optimization.

## Server state

- Every request-changing parameter must be included in its query key.
- Use feature-owned query-key factories.
- Configure `staleTime` according to the data’s real freshness requirements.
- Avoid refetching data solely because a component rerendered.
- Pass TanStack Query’s `AbortSignal` to API requests.
- Cancel requests whose results are no longer required.
- Keep previously loaded data visible during recoverable background failures.
- Invalidate the narrowest relevant query scope.
- Do not clear the entire cache except during account or session transitions.
- Use optimistic updates only when rollback behavior is safe and predictable.

## Network requests

- Avoid duplicate requests for the same server state.
- Debounce search requests when appropriate.
- Do not send a request on every keystroke unless the feature explicitly requires it.
- Prefer pagination or cursor-based loading for large result sets.
- Do not request fields or response data that the UI does not use.
- Stop polling and refresh timers when their owning screen is not active.
- Use background refresh only when stale data has meaningful user impact.

## Images

- Specify image width and height to reduce layout shifts.
- Use `loading="lazy"` for below-the-fold images.
- Do not lazy-load the primary above-the-fold image when it delays meaningful content.
- Use appropriately sized image assets.
- Avoid serving large source images when a smaller display size is required.
- Prefer modern image formats where deployment requirements permit.
- Avoid embedding large images directly into JavaScript bundles.

Example:

```tsx
<img
  alt="Project preview"
  height={360}
  loading="lazy"
  src="/images/project-preview.webp"
  width={640}
/>
```

## Icons

- Avoid importing entire icon collections.
- Import individual icons where the library supports it.
- Prefer project-owned SVG icons for small, frequently used control sets.
- Do not duplicate the same SVG markup across many components.
- Decorative icons must be hidden from assistive technologies.
- Meaningful icon-only controls require an accessible name.

## Fonts

- Prefer system fonts unless brand requirements need custom fonts.
- Load custom fonts locally when practical.
- Limit font families, weights, and styles.
- Preload only fonts required for initial rendering.
- Use an appropriate `font-display` strategy.
- Avoid importing unused font weights.

## CSS

- Keep global CSS focused on tokens, resets, layouts, and shared primitives.
- Keep feature-specific styles inside the owning feature.
- Avoid broad selectors that trigger unexpected application-wide styling.
- Avoid introducing a second global styling framework.
- Remove obsolete CSS when components are deleted.
- Do not solve isolated layout problems with large global overrides.
- Inspect total CSS size through `bun run bundle:check`.

## Third-party dependencies

Before adding a dependency, evaluate:

- Bundle size
- Tree-shaking support
- Maintenance activity
- Browser support
- Security history
- TypeScript quality
- Whether the platform already provides the needed capability
- Whether a small project-owned implementation would be clearer

Do not add a large utility library for a single small function.

Do not import complete libraries when modular imports are available.

## Third-party scripts

- Avoid blocking third-party scripts.
- Load optional analytics or monitoring after critical application startup.
- Do not add scripts directly to `index.html` without review.
- Document the reason for every third-party browser script.
- Ensure third-party scripts are compatible with the production Content Security Policy.
- Never expose private credentials through browser scripts.

## Rendering large collections

Before adding virtualization:

1. Confirm that the collection is large enough to cause a measurable problem.
2. Determine whether the bottleneck is DOM rendering, React work, network requests, or expensive child components.
3. Reduce unnecessary requests or expensive computations first.
4. Apply virtualization only when rendering pressure remains.
5. Verify keyboard navigation and accessibility after virtualization.

Virtualization is appropriate for large lists, tables, grids, feeds, and monitoring dashboards when only visible or near-visible content needs to be mounted.

## Performance investigation order

Use this order when investigating a performance issue:

1. Reproduce the issue consistently.
2. Measure network activity, JavaScript execution, rendering, layout, or memory.
3. Identify the actual bottleneck.
4. Apply the smallest targeted change.
5. Measure again.
6. Keep the change only when it produces a meaningful improvement.

Do not optimize based only on assumptions.

## Verification

Run all checks:

```bash
bun run verify
```

Run only the production build and bundle budget:

```bash
bun run build:check
```

Inspect only an existing build:

```bash
bun run bundle:check
```

Expected production artifacts include:

```text
dist/
├── .vite/
│   ├── license.md
│   └── manifest.json
└── assets/
    ├── index-[hash].js
    ├── index-[hash].css
    └── route-[hash].js
```

## Review checklist

Before merging a performance-sensitive change, confirm:

- The production build passes.
- Bundle budgets pass.
- Lazy routes remain separate chunks.
- No large dependency was added accidentally.
- No entire icon or utility package was imported unnecessarily.
- New network requests are intentional.
- Query keys include all request parameters.
- Images have explicit dimensions where appropriate.
- Expensive rendering changes were measured.
- The optimization does not reduce accessibility or correctness.
