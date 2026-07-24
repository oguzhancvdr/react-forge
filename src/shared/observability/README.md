# Observability

Vendor-neutral technical error reporting.

## Rules

- Features must not import monitoring vendors.
- Use `reportError` for unexpected technical failures.
- Expected validation and business errors remain local.
- Never report credentials, tokens, response bodies, or form values.
- Never let the reporter throw into application code.
- Use stable operation names rather than full query keys.
- User-facing messages and technical reports are separate concerns.

## Vendor integration

Configure one reporter during application startup:

```ts
setErrorReporter({
  captureException(error, context) {
    monitoringVendor.captureException(error, {
      extra: context,
    });
  },
});
```
