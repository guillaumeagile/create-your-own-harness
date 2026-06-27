# Refactor Route Handler

Thin out a fat route handler by extracting use case and repository layers. Argument: route file path.

## Target shape after refactor

```typescript
// app/api/<domain>/route.ts
export async function POST(request: NextRequest) {
  const user = await requireAuthenticatedUser();
  const input = createGroupSchema.parse(await request.json());
  const result = await createGroup({ userId: user.id, input });
  if (!result.ok) return toHttpError(result.error);
  return NextResponse.json(result.value, { status: 201 });
}
```

## What to extract

1. **Business logic → use case** in `features/<domain>/use-cases/<name>.ts`
   - No `NextRequest`, `NextResponse`, or React imports
   - Returns `Result<T, DomainError>`

2. **SQL → repository** in `features/<domain>/repositories/<domain>Repository.ts`
   - Typed methods: `create`, `findById`, `listForUser`, etc.
   - Returns `Result<T, PersistenceError>` or `Option<T>`
   - `db.pragma('foreign_keys = ON')` must be set (GUIDELINES §7.1)

3. **Schema → feature schemas file** in `features/<domain>/schemas.ts`
   - Shared by route, server actions, forms, and tests

4. **Error mapping → shared helper** `lib/http/toHttpError.ts`
   - Switch on `error.kind`, returns correct status code

## Verify after refactor

- Route file has no raw SQL
- Route file has no business rules
- `bun run build` passes
- `bun test` passes (update or add tests if needed)
