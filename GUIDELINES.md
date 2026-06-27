# Guidelines - Next Level Agentic Coding

## Purpose

This document defines how future agentic coding should be done in this project.

The goal is to move from a fast prototype to a codebase that is:

- maintainable
- testable
- secure by default
- explicit in its architecture
- honest about feature completeness
- pleasant to evolve with AI assistance

These guidelines are based on the findings from `CODE_REVIEW.md` and `ARCHITECTURAL_CRITIQUE.md`.

---

## 1. Product and Delivery Rules

### 1.1 Do Not Mark a Feature Complete Too Early

A feature is not complete because files exist or the app builds.

A feature is complete only when:

- the happy path works end-to-end
- at least one expected failure path is tested
- authorization is verified
- validation is verified
- the UI exposes the feature correctly
- the implementation plan is updated after verification
- the project builds successfully

### 1.2 Every Phase Must Have a Hardening Step

Each phase should end with:

- manual test notes
- at least one automated test when practical
- security review of touched endpoints
- architecture review of newly introduced abstractions
- update of `IMPLEMENTATION_PLAN.md`

### 1.3 Prefer Small Vertical Slices

Build one complete use case at a time.

A vertical slice includes:

- route/page or endpoint
- schema
- use case
- repository access
- authorization
- UI state
- tests
- manual verification

Do not implement all APIs first and UI later unless explicitly needed.

---

## 2. Architecture Style

### 2.1 Use Vertical Slice Architecture

Organize code around features and use cases, not technical layers alone.

Preferred shape:

```text
features/
  groups/
    schemas.ts
    types.ts
    use-cases/
      createGroup.ts
      joinGroup.ts
      listGroupsForUser.ts
    repositories/
      groupRepository.ts
    components/
      GroupCard.tsx
      CreateGroupForm.tsx
    tests/
      createGroup.test.ts
      joinGroup.test.ts
```

Next.js routes should remain thin wrappers:

```text
app/api/groups/route.ts
app/groups/create/page.tsx
```

They should delegate to feature code.

### 2.2 Keep Route Handlers Thin

API route handlers should only:

1. authenticate the user
2. parse and validate input
3. call a use case
4. map the result to an HTTP response

They should not contain raw SQL or business rules.

Bad:

```typescript
export async function POST(request: NextRequest) {
  const body = await request.json();
  const groupId = nanoid();
  db.prepare('INSERT INTO groups ...').run(...);
  return NextResponse.json(...);
}
```

Good:

```typescript
export async function POST(request: NextRequest) {
  const user = await requireAuthenticatedUser();
  const input = createGroupSchema.parse(await request.json());
  const result = await createGroup({ userId: user.id, input });
  return toHttpResponse(result);
}
```

### 2.3 Use Use Cases for Business Rules

Each meaningful user action should have a use case:

- `registerUser`
- `createGroup`
- `joinGroup`
- `deleteGroup`
- `addBackpackItem`
- `togglePackedStatus`
- `calculateGroupWeight`

Use cases should be framework-independent where possible.

They should not import `NextRequest`, `NextResponse`, or React.

### 2.4 Use Repositories for Persistence

Raw SQL belongs in repositories, not in API routes or pages.

Repositories should:

- expose typed methods
- centralize SQL
- preserve database invariants
- use transactions when multiple writes belong together

Example:

```typescript
export type GroupRepository = Readonly<{
  create: (group: NewGroup) => Result<Group, PersistenceError>;
  findById: (id: GroupId) => Option<Group>;
  findByInviteCode: (code: InviteCode) => Option<Group>;
  listForUser: (userId: UserId) => readonly GroupSummary[];
}>;
```

### 2.5 Server Components Should Not Fetch Internal HTTP APIs

Avoid this:

```typescript
await fetch(`${process.env.NEXTAUTH_URL}/api/groups`);
```

Prefer direct server-side calls:

```typescript
const groups = await listGroupsForUser({ userId });
```

Internal HTTP calls add overhead, depend on environment variables, and hide type information.

---

## 3. TypeScript Rules

### 3.1 No `any` in Application Code

Avoid:

```typescript
const userId = (session.user as any).id;
const group = db.prepare(...).get(...) as any;
```

Use explicit types, module augmentation, and typed repository boundaries.

If a type is unknown, model it.

### 3.2 Use Branded Types for Domain IDs

IDs should not all be plain strings.

```typescript
type Brand<T, Name extends string> = T & { readonly __brand: Name };

export type UserId = Brand<string, 'UserId'>;
export type GroupId = Brand<string, 'GroupId'>;
export type InviteCode = Brand<string, 'InviteCode'>;
```

This prevents accidentally passing a `UserId` where a `GroupId` is expected.

### 3.3 Favor Immutability

Prefer:

- `const` over `let`
- `readonly` object properties
- `readonly` arrays
- pure functions
- immutable transformations

Avoid mutation-heavy code unless there is a clear reason.

Good:

```typescript
const updatedItems = items.map(item =>
  item.id === targetId ? { ...item, isPacked: !item.isPacked } : item
);
```

### 3.4 Make Invalid States Unrepresentable

Use discriminated unions instead of boolean soup.

Bad:

```typescript
type RequestState = {
  loading: boolean;
  error?: string;
  data?: Group[];
};
```

Good:

```typescript
type RequestState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'failure'; readonly error: string };
```

### 3.5 Use `unknown` at Boundaries

External data should enter the system as `unknown` and be parsed with schemas.

```typescript
const body: unknown = await request.json();
const input = createGroupSchema.parse(body);
```

Do not trust request bodies, database JSON, cookies, or environment variables.

---

## 4. Functional Error Handling

### 4.1 Prefer `Result` and `Option` for Expected Failures

Expected failures should not be represented by thrown exceptions.

Use `Result` for operations that can fail:

```typescript
type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
```

Use `Option` for nullable lookup results:

```typescript
type Option<T> =
  | { readonly kind: 'some'; readonly value: T }
  | { readonly kind: 'none' };
```

Expected failures:

- invalid invite code
- user already exists
- group not found
- user is not a member
- max weight exceeded

Unexpected failures may crash or return generic 500s after logging.

### 4.2 Avoid Catch-All Error Handling for Business Cases

Do not hide domain failures in generic `catch` blocks.

Bad:

```typescript
try {
  createGroup(...);
} catch {
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
```

Good:

```typescript
const result = createGroup(...);

if (!result.ok) {
  return toHttpError(result.error);
}

return NextResponse.json(result.value, { status: 201 });
```

### 4.3 Centralize HTTP Error Mapping

Use one function to convert domain errors to HTTP responses.

```typescript
function toHttpError(error: DomainError): NextResponse {
  switch (error.kind) {
    case 'Unauthorized':
      return NextResponse.json({ error: error.message }, { status: 401 });
    case 'Forbidden':
      return NextResponse.json({ error: error.message }, { status: 403 });
    case 'ValidationFailed':
      return NextResponse.json({ error: error.message }, { status: 400 });
    case 'NotFound':
      return NextResponse.json({ error: error.message }, { status: 404 });
  }
}
```

---

## 5. Validation and Schemas

### 5.1 Shared Schemas

Validation schemas should live near the feature and be shared by:

- API routes
- server actions
- client forms
- tests

Example:

```text
features/groups/schemas.ts
```

### 5.2 Parse, Do Not Validate Manually

Prefer parsing into a trusted type:

```typescript
const input = createGroupSchema.parse(body);
```

Avoid spreading untrusted data around.

### 5.3 Normalize Inputs

Schemas should normalize when useful:

- trim strings
- lowercase emails
- uppercase invite codes
- clamp or validate numeric ranges

Example:

```typescript
const inviteCodeSchema = z
  .string()
  .trim()
  .length(6)
  .transform(value => value.toUpperCase());
```

---

## 6. Security Rules

### 6.1 Security Is Not a Final Polish Phase

Security must be considered inside every feature slice.

Every endpoint should answer:

- Who can call this?
- What object are they allowed to access?
- Can this be brute-forced?
- Can this be spammed?
- What is logged if it fails?

### 6.2 Centralize Authorization Helpers

Use helpers like:

```typescript
requireAuthenticatedUser();
requireGroupMember(userId, groupId);
requireGroupOwner(userId, groupId);
```

Do not duplicate authorization SQL in every route.

### 6.3 Rate Limit Sensitive Endpoints

Rate limit at least:

- registration
- credentials login
- invite code join
- group creation
- future item creation if abused

### 6.4 Invite Codes Must Be First-Class

Invite codes should be stored and indexed.

Preferred model:

```sql
invite_code TEXT UNIQUE NOT NULL
```

Do not derive invite codes from group IDs.

Do not generate random codes without storing them.

### 6.5 Passwords

Passwords must:

- never be stored in clear text
- be hashed with bcrypt or stronger password hashing
- be compared with the hashing library
- never be logged
- never be returned in API responses

---

## 7. Database Rules

### 7.1 Enable Foreign Keys

SQLite foreign keys must be explicitly enabled:

```typescript
db.pragma('foreign_keys = ON');
```

### 7.2 Use Transactions for Multi-Write Use Cases

Examples requiring transactions:

- create group + add creator as member
- delete group + delete members + delete items
- add item + update derived weight cache if introduced

### 7.3 Use Migrations

`CREATE TABLE IF NOT EXISTS` is not enough for long-term evolution.

The project should adopt:

- Drizzle migrations
- Prisma migrations
- or a minimal custom migration table

### 7.4 Add Indexes Intentionally

Indexes should exist for:

- `users.email`
- `groups.invite_code`
- `group_members.user_id`
- `group_members.group_id`
- `items.group_id`
- `items.category` if filtering is frequent

---

## 8. Frontend Rules

### 8.1 Componentize Repeated UI

Create shared UI components before duplicating styling across pages.

Minimum components:

- `Button`
- `Card`
- `Input`
- `FormField`
- `FormError`
- `PageShell`
- `LoadingButton`
- `EmptyState`

### 8.2 Forms Should Use Shared Schemas

Use Zod schemas on the client and server.

Recommended stack:

- `react-hook-form`
- `@hookform/resolvers/zod`
- shared feature schemas

### 8.3 Every Async UI Needs State

Async UI should represent:

- idle
- loading
- success
- failure

Do not leave users without feedback.

### 8.4 Accessibility Is Required

Every form should have:

- labels
- error text associated with fields
- keyboard navigation
- visible focus states
- no color-only meaning

### 8.5 Refreshing Server Components After Mutations

`router.refresh()` alone is not reliable after a client-side mutation in the App Router. It invalidates the cache but does not guarantee the server component re-renders visibly.

After a successful mutation (create, join, delete), always combine:

```typescript
router.push('/current-path');
router.refresh();
```

`router.push()` triggers a full navigation to the same route, which forces the server component to re-run and fetch updated data. `router.refresh()` invalidates the cache so stale data is not served.

Bad:

```typescript
await fetch('/api/groups', { method: 'POST', ... });
router.refresh(); // may not visibly update the group list
```

Good:

```typescript
await fetch('/api/groups', { method: 'POST', ... });
router.push('/dashboard');
router.refresh();
```

---

## 9. Tailwind and Styling Rules

### 9.1 Use One Clean Tailwind Setup

Do not mix Tailwind v3 and v4 conventions.

For this project, prefer Tailwind v4 intentionally:

- `tailwindcss@4`
- `@tailwindcss/postcss`
- `postcss.config.mjs`
- `@import "tailwindcss"`

If using Tailwind v3, use the v3 setup fully:

- `tailwind.config.ts`
- `postcss.config.mjs`
- `@tailwind base;`
- `@tailwind components;`
- `@tailwind utilities;`

### 9.2 Avoid Huge Utility-Class Blobs

If the same group of classes appears repeatedly, extract a component.

Do not let pages become unreadable because of styling noise.

### 9.3 Establish Design Tokens

Common colors, spacing patterns, radius, and shadows should be centralized through Tailwind theme or reusable components.

---

## 10. Testing Rules

### 10.1 Build Passing Is Not Enough

`bun run build` is mandatory after code changes, but it is not a behavioral test.

Every feature should include at least one meaningful test or manual verification note.

### 10.2 Test the Use Cases

Use cases are the best place for unit tests because they avoid HTTP and UI complexity.

Test examples:

- user cannot join a missing group
- user cannot join the same group twice
- group creator is automatically a member
- non-owner cannot delete group
- max weight cannot be exceeded without override

### 10.3 Test API Boundaries

API integration tests should verify:

- 401 when unauthenticated
- 403 when unauthorized
- 400 on invalid input
- 404 on missing resources
- 201/200 on success

### 10.4 Test Critical User Journeys

Use E2E tests for:

- register
- login
- create group
- view dashboard
- join group
- logout

---

## 11. Observability Rules

### 11.1 Log Unexpected Failures

Expected domain failures should be returned as typed errors.

Unexpected failures should be logged with context:

- operation
- user id when available
- group id when available
- error message
- stack trace in non-production or secure logging systems

### 11.2 Do Not Log Secrets

Never log:

- passwords
- password hashes
- session tokens
- cookies
- CSRF tokens
- full authorization headers

---

## 12. Environment and Configuration Rules

### 12.1 Validate Environment Variables at Startup

Use Zod to validate required env vars.

Example variables:

- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- database path/url

### 12.2 No Hardcoded Localhost in Core Logic

Avoid hardcoding:

```typescript
'http://localhost:3000'
```

Prefer direct server-side calls or validated env config.

---

## 13. Agentic Coding Workflow

### 13.1 Before Coding

The agent should:

1. read the relevant guidelines
2. inspect the existing feature structure
3. identify the use case
4. identify security and testing implications
5. update a short task plan

### 13.2 During Coding

The agent should:

- keep edits small
- avoid broad rewrites unless requested
- avoid adding comments unless asked
- preserve user changes
- prefer typed abstractions over quick `any`
- use vertical slices
- add validation and authorization in the same slice

### 13.3 After Coding

The agent must:

1. run `bun run build`
2. run relevant tests if present
3. manually test at least one success or failure path when practical
4. update `IMPLEMENTATION_PLAN.md` only after verification
5. summarize what changed and what remains risky

---

## 14. Definition of Done

A feature is done when all applicable items are true:

- code compiles
- no new `any` introduced
- schemas are shared where relevant
- use case exists for business behavior
- persistence is behind a repository
- expected failures use `Result`/`Option` or equivalent typed errors
- route handler is thin
- authorization is explicit
- validation is explicit
- at least one failure path is tested
- UI has loading and error states
- implementation plan is updated

---

## 15. Immediate Next Refactoring Targets

Before continuing Phase 4, prioritize:

1. Fix Tailwind configuration cleanly.
2. Fix invite code as a first-class stored field.
3. Add Auth.js session type augmentation.
4. Introduce `Result` and `Option` helpers.
5. Extract group repositories.
6. Extract group use cases.
7. Enable SQLite foreign keys.
8. Add migrations or schema versioning.
9. Add rate limiting for auth and invite endpoints.
10. Add integration tests for Phase 2 and Phase 3.

---

## Final Principle

Agentic coding should not optimize for producing the most code quickly.

It should optimize for producing the smallest coherent vertical slice that is correct, typed, tested, secure enough, and easy for the next agent or human to understand.
