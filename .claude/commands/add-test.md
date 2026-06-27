# Add Tests

Add meaningful tests for a use case or feature. Argument: use case or file path to test.

## Where tests live

```
features/<domain>/tests/<useCaseName>.test.ts
```

## What to test (GUIDELINES §10.2 — test the use cases)

Use case unit tests (no HTTP, no UI):
- happy path: expected output given valid input
- not-found: missing group / user returns `Option.none` or `Result.error`
- already-exists: duplicate registration / double join returns typed error
- unauthorized: non-member / non-owner gets `Forbidden` result
- validation: invalid input rejected before persistence

API boundary tests (GUIDELINES §10.3):
- `401` when unauthenticated
- `403` when unauthorized (wrong user/group)
- `400` on invalid input (missing fields, wrong types)
- `404` on missing resources
- `201`/`200` on success

## Test style

Use `describe` + `it` blocks. Name tests as behavior, not implementation:
- `it('returns an error when the group does not exist')`
- NOT `it('calls findById with the groupId')`

Use `Result` / `Option` assertions directly — do not unwrap with `as`:
```ts
expect(result.ok).toBe(false);
expect(result.error.kind).toBe('NotFound');
```

## After adding tests

Run `bun test` and confirm they pass.
