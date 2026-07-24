# Frontend Architecture Template — Design System

## 1. Visual Theme and Atmosphere

The interface is calm, precise, professional, and content-first.

Use generous whitespace, clear hierarchy, restrained decoration, and semantic
HTML. The design should be suitable for dashboards, administration panels,
internal tools, and SaaS applications.

Avoid excessive gradients, glass effects, decorative animation, and visual
noise.

## 2. Color Roles

The executable color values live in:

`src/app/styles/theme.css`

Semantic roles:

- `background`: page canvas
- `foreground`: primary text
- `card`: elevated content surface
- `primary`: primary actions and active states
- `secondary`: low-emphasis actions
- `muted`: secondary surfaces and supporting text
- `danger`: destructive actions and errors
- `success`: successful operations
- `warning`: cautionary states
- `border`: structural separation
- `ring`: keyboard focus indication

Components must use semantic roles rather than introducing arbitrary colors.

## 3. Typography

- Use the system sans-serif stack.
- Use one clear `h1` per page.
- Headings must describe document structure, not visual size alone.
- Body content should remain readable at normal browser zoom.
- Supporting text uses the muted foreground token.
- Do not use uppercase for long labels or body content.

## 4. Component Styling

### Buttons

- Primary: one dominant action per region.
- Secondary: normal alternative action.
- Outline: lower-emphasis action.
- Ghost: toolbar or compact contextual action.
- Danger: destructive operation.
- Icon-only buttons require an accessible name.

### Cards

- Use `article.card` for independent content regions.
- Cards should have a meaningful heading.
- Avoid placing every small group inside a card.

### Forms

- Associate every control with a visible label.
- Put validation messages next to the affected field.
- Use native input types.
- Required state must not depend on color alone.

### Dialogs

- Use native `dialog` behavior or the shared dialog adapter.
- Dialog titles must describe the requested decision.
- Destructive confirmation must name the affected resource.

## 5. Layout Principles

- Use content-driven widths.
- Prefer normal document flow.
- Use grid for two-dimensional page structure.
- Use flexbox for action groups and aligned controls.
- Preserve whitespace between unrelated regions.
- Do not use absolute positioning for primary layout.

## 6. Depth and Elevation

- Borders establish most surface separation.
- Shadows are subtle and reserved for overlays or elevated cards.
- Do not stack multiple elevation effects on the same component.

## 7. Accessibility Rules

- Use semantic HTML before ARIA.
- All interactive elements must be keyboard accessible.
- Focus indicators must remain visible.
- Status changes must be announced when necessary.
- Color must never be the only indication of state.
- Touch targets should remain usable on narrow screens.

## 8. Responsive Behavior

- Start with a single-column mobile layout.
- Add columns only when content width permits.
- Tables must remain operable on narrow screens.
- Navigation may collapse, but primary actions must remain discoverable.
- Avoid hiding essential information only to fit a smaller viewport.

## 9. Do

- Reuse Oat semantic patterns.
- Reuse `shared/ui` adapters.
- Use project tokens from `theme.css`.
- Keep business components inside their feature.
- Keep page hierarchy understandable without CSS.

## 10. Do Not

- Add arbitrary colors inside feature components.
- Duplicate shared component behavior.
- introduce a second global styling framework.
- Create business-specific components inside `shared/ui`.
- Depend on placeholder-only form labels.
- Remove visible keyboard focus.
- copy a third-party brand identity literally.

## 11. Agent Instructions

When generating UI:

1. Read this file before creating components.
2. Use semantic HTML and Oat patterns.
3. Check `src/shared/ui` before creating a reusable primitive.
4. Place business-specific components inside their feature.
5. Use token variables instead of arbitrary colors.
6. Preserve accessibility and responsive behavior.
7. Run `bun run check` before completing the change.
