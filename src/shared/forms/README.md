# Shared Forms

Reusable form presentation and mechanics.

## Allowed

- Field layout
- Labels and descriptions
- Accessible error presentation
- Form-level status components
- Generic form utilities

## Not allowed

- Feature-specific schemas
- API endpoint knowledge
- Business validation messages
- Application routes
- Authentication behavior

## React Hook Form rules

- Use `register` for native inputs.
- Use `Controller` only for controlled components.
- Define complete `defaultValues`.
- Keep Zod schemas inside the owning feature.
- Use `root.server` for submission-level failures.
- Keep API errors separate from field validation errors.
