# New Feature Slice

Build a complete vertical slice for a feature. Argument: feature name (e.g. `createGroup`).

## What to build

A vertical slice as defined in GUIDELINES.md §2.1:

```
features/<domain>/
  schemas.ts          — Zod schemas (shared by route, server actions, tests)
  types.ts            — branded types, domain interfaces
  use-cases/
    <featureName>.ts  — business logic, no Next.js imports
  repositories/
    <domain>Repository.ts
  components/         — React components (if UI needed)
  tests/
    <featureName>.test.ts
```

Route handler in `app/api/<domain>/route.ts` — thin wrapper only (auth → validate → use case → HTTP response).

## Rules to follow

- **No `any`** — model all types explicitly (GUIDELINES §3.1)
- **Branded IDs** — `UserId`, `GroupId`, etc. (GUIDELINES §3.2)
- **`Result<T,E>` / `Option<T>`** — use for expected failures, never throw (GUIDELINES §4.1)
- **Thin route handlers** — only: authenticate, parse, call use case, map response (GUIDELINES §2.2)
- **Shared schemas** — one schema file used by route + form + tests (GUIDELINES §5.1)
- **Authorization in the slice** — `requireAuthenticatedUser()`, `requireGroupMember()` (GUIDELINES §6.2)
- **Repository for SQL** — no raw SQL in routes or use cases (GUIDELINES §2.4)
- **Immutability** — `readonly`, `const`, pure functions (GUIDELINES §3.3)

## Error mapping

Use centralized `toHttpError(error: DomainError)` in route handlers (GUIDELINES §4.3).

## Refreshing server components after mutations (GUIDELINES §8.5)

After a successful mutation in a client component, always use both:

```typescript
router.push('/current-path');
router.refresh();
```

Never rely on `router.refresh()` alone — it does not reliably trigger a server component re-render.

## After coding

1. Run `bun run build`
2. Run `bun test`
3. Verify the happy path and at least one failure path manually
4. Feature is NOT done until all items in GUIDELINES §14 are true
