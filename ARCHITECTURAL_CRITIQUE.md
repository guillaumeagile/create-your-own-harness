# Architectural Critique - Trekking Backpack Planner

**Date**: 2026-06-23  
**Scope**: Architecture, technology choices, backend, frontend, persistence, security, and delivery process  
**Tone**: intentionally critical  
**Verdict**: the project is a functional prototype, not a solid application foundation yet.

---

## Executive Summary

The code produced so far demonstrates that the application idea is feasible, but the current implementation is closer to a demo than a maintainable product.

The main issue is not a single bug. The main issue is that the project lacks a clear architecture. Business rules, database access, validation, authentication assumptions, and UI concerns are mixed directly into Next.js route handlers and pages.

The stack can work, but the way it is currently used creates avoidable fragility:

- Authentication is present but thinly integrated.
- SQLite is used directly without migrations, repositories, or a schema evolution strategy.
- API routes contain too much logic.
- Types are weak where they matter most.
- The frontend is visually improved but not structurally robust.
- Security is incomplete.
- Testing is absent.
- Several features were marked complete too early.

The application should be treated as an exploratory prototype that now needs hardening and refactoring before adding more features.

---

## 1. Architectural Critique

### 1.1 No Clear Layering

The codebase currently mixes:

- HTTP handling
- Authentication checks
- Input validation
- Business logic
- SQL queries
- Response formatting

inside the same route files.

Example pattern:

```typescript
export async function POST(request: NextRequest) {
  const session = await auth();
  const body = await request.json();
  const parsed = schema.parse(body);
  db.prepare(...).run(...);
  return NextResponse.json(...);
}
```

This is fine for a spike, but it does not scale. Every future feature will repeat the same patterns and bugs.

**Better architecture**:

```text
app/api/.../route.ts        HTTP boundary only
lib/use-cases/...           business rules
lib/repositories/...        database access
lib/schemas/...             validation contracts
lib/auth/...                session/user helpers
lib/errors/...              domain/API error mapping
```

### 1.2 No Domain Model

The application has important concepts:

- User
- Group
- Group member
- Invite code
- Backpack item
- Packed state
- Weight limit

But these concepts are not modeled explicitly. They only exist as raw SQL rows, loosely typed objects, and UI assumptions.

This makes it easy to introduce contradictions, such as the invite-code bug:

- creation returned one invite code
- join looked up another invite code strategy
- detail page displayed a third implicit rule

This is a direct consequence of not modeling `InviteCode` as a first-class concept.

### 1.3 Features Were Marked Complete Too Early

Phase 3 was marked complete even though at least one core use case was broken: joining a group via invite code.

A feature should not be considered complete because:

- the route exists
- the page exists
- the build passes

A feature is complete when:

- the happy path works end-to-end
- failure paths are tested
- authorization is verified
- data consistency is verified
- the UI exposes the feature correctly

The implementation plan currently tracks file creation more than actual validated behavior.

---

## 2. Technology Choices Critique

### 2.1 Next.js for Both Frontend and Backend

Next.js is convenient for a small full-stack application, but the current implementation leans too heavily on route handlers as the backend architecture.

**Pros**:

- Fast to bootstrap
- Good for SSR and app router
- Auth.js integration is available
- One repository and one runtime

**Cons in this project**:

- Backend logic is too close to UI routing
- API route handlers become dumping grounds
- Testing backend behavior is more awkward than with a dedicated service layer
- Server/client boundaries are easy to blur
- Fetching internal API routes from server components is awkward and fragile

Example concern:

```typescript
fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/groups`)
```

A server component should not need to call its own HTTP API to read application data. It should call a use case or repository directly.

### 2.2 SQLite with `better-sqlite3`

SQLite is reasonable for a prototype or local-first application. `better-sqlite3` is simple and fast.

However, the current usage is too raw.

**Problems**:

- No migrations
- No schema versioning
- No seed strategy
- No typed query layer
- No transaction boundaries for multi-step operations
- Foreign keys may not be enforced unless explicitly enabled
- Database path is hardcoded through `process.cwd()`

For this project, SQLite is not the problem. The problem is using SQLite without discipline.

A safer choice would be one of:

- SQLite + Drizzle ORM
- SQLite + Prisma
- SQLite + custom repository layer and migrations

### 2.3 Auth.js / NextAuth

Auth.js is a good choice, but it was integrated minimally.

**Problems**:

- Session types are not properly extended
- Repeated `(session.user as any).id`
- Login testing with curl is difficult because of CSRF flow
- No explicit session duration policy
- No account verification
- No password reset flow
- No rate limiting around credentials authentication

The use of Auth.js is acceptable, but the surrounding security model is incomplete.

### 2.4 Tailwind CSS

Tailwind is a good choice for this project. The UI became visually better quickly.

But the frontend code now has large blocks of utility classes directly inside pages. This creates noisy components and makes reuse difficult.

**Problems**:

- No component system
- No shared Button/Card/Input components
- Repeated styles across pages
- Large page files
- No design tokens beyond Tailwind classes

Tailwind is not the issue. Lack of componentization is.

### 2.5 Bun

Bun is fast and convenient, but it may add friction depending on deployment target and library compatibility.

**Risks**:

- Some Node ecosystem packages still assume Node/npm behavior
- Production hosting may need extra care
- Team familiarity may be lower than npm/pnpm

Bun is fine for this prototype, but the project should confirm deployment compatibility early.

---

## 3. Backend Critique

### 3.1 API Routes Are Too Fat

The API route handlers contain too much responsibility.

They should mostly do:

1. Parse request
2. Get authenticated user
3. Call a use case
4. Map result to HTTP response

Instead, they directly perform SQL, authorization, validation, and response logic.

This makes routes harder to test and harder to reuse.

### 3.2 Authorization Is Repeated and Informal

Authorization checks are manually repeated:

```typescript
const member = db.prepare(...).get(groupId, userId);
```

or:

```typescript
if (group.created_by !== userId) { ... }
```

This creates risk that future endpoints forget a check.

Authorization should be centralized with helpers like:

```typescript
requireAuthenticatedUser()
requireGroupMember(userId, groupId)
requireGroupOwner(userId, groupId)
```

### 3.3 No Transaction Boundaries

Group creation performs multiple writes:

1. insert group
2. insert group member

These should be in a transaction. If the first write succeeds and the second fails, the database can become inconsistent.

This applies even more strongly to future item and weight operations.

### 3.4 Invite Code Is Poorly Designed

The invite code design is currently not robust.

Potential approaches:

**Bad**:

- random code generated but not stored
- first six characters of group ID

**Better**:

- `invite_code` column with unique index
- regenerate endpoint
- expiration optional
- rate-limited join attempts
- collision handling

Using part of the group ID as an invite code leaks internal identifiers and makes invite code behavior tied to database identity.

### 3.5 Error Handling Is Too Generic

Most routes return:

```json
{ "error": "Internal server error" }
```

This is fine for clients, but there is no server-side diagnostic logging. In production, this becomes painful.

There should be structured logging with context:

- route
- user id
- group id
- validation failure
- database failure

### 3.6 Too Much `any`

The code frequently uses `any` for database rows and sessions.

This undermines TypeScript exactly where correctness matters most: authentication and persistence.

Examples:

```typescript
const userId = (session.user as any).id;
const group = db.prepare(...).get(groupId) as any;
```

This should be replaced with:

- Auth.js module augmentation
- explicit row interfaces
- typed repository methods

---

## 4. Frontend Critique

### 4.1 Pages Are Doing Too Much

Pages contain layout, form state, validation, fetch calls, error display, styling, and navigation.

This is acceptable for the first page or two, but it will become messy quickly.

The frontend needs shared components:

- `Button`
- `Card`
- `TextInput`
- `PageShell`
- `FormError`
- `LoadingButton`
- `GroupCard`

### 4.2 Visual Design Improved, UX Robustness Did Not

The homepage is visually modern, but UX robustness is still weak.

Missing:

- consistent error display
- skeleton loading
- disabled states everywhere
- optimistic updates
- empty states with clear actions
- form-level and field-level validation
- accessibility audit

### 4.3 Client-Side Validation Is Minimal

Some forms have manual checks, but validation rules are duplicated between client and server.

Better:

- centralize Zod schemas in `lib/schemas.ts`
- use `react-hook-form`
- use `@hookform/resolvers/zod`
- share validation between client and API routes

### 4.4 Server Components Fetch Internal HTTP APIs

The dashboard and group detail pages fetch internal API routes. This is unnecessary overhead and introduces coupling to `NEXTAUTH_URL`.

Server components should call server-side functions directly:

```typescript
const groups = await listGroupsForUser(userId);
```

not:

```typescript
fetch('http://localhost:3000/api/groups')
```

This is both cleaner and easier to test.

### 4.5 Tailwind Configuration Is Wrecked

The Tailwind setup is currently ambiguous and fragile.

The project uses `tailwindcss@^4.3.1`, but the surrounding configuration does not clearly match a clean Tailwind v4 setup:

- `app/app.css` only contains `@import "tailwindcss"`.
- `autoprefixer` and `postcss` are installed, but there is no `postcss.config.*` file.
- There is no `tailwind.config.*` file. This can be acceptable in Tailwind v4, but leaves theme and content customization unclear.
- The Tailwind v4 PostCSS plugin `@tailwindcss/postcss` is not installed.

This creates a hybrid v3/v4 feeling: the build may pass, but the styling pipeline is not explicit enough and may break depending on tooling or deployment environment.

The project should choose one clean path:

**Option A: Tailwind v4**

- install `@tailwindcss/postcss`
- add `postcss.config.mjs`
- keep `@import "tailwindcss"`
- add a Tailwind config only if custom theme/content configuration is needed

**Option B: Tailwind v3**

- downgrade to `tailwindcss@3`
- add `tailwind.config.ts`
- add `postcss.config.mjs`
- use `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`

For this project, Tailwind v4 is acceptable, but it must be configured intentionally instead of accidentally.

---

## 5. Database and Persistence Critique

### 5.1 No Migration System

The schema is created with `CREATE TABLE IF NOT EXISTS`. This is not a migration strategy.

It cannot handle:

- adding columns safely
- backfilling data
- changing indexes
- adding constraints
- rolling back changes

As soon as the app evolves, schema drift will become a problem.

### 5.2 No Explicit Index Strategy

Queries already depend on:

- `users.email`
- `group_members.user_id`
- `group_members.group_id`
- `items.group_id`

Some indexes may exist implicitly via unique constraints, but the schema should be explicit about performance-critical indexes.

### 5.3 No Data Access Boundary

The database is imported directly in routes. This means every route can mutate anything.

A repository layer would protect invariants and reduce duplication.

### 5.4 Foreign Key Enforcement Is Unclear

SQLite requires `PRAGMA foreign_keys = ON` to enforce foreign keys.

If it is not enabled, declared foreign keys are documentation only.

---

## 6. Security Critique

### 6.1 Security Was Treated as a Later Phase

Security appears in the plan as a checklist, but several security decisions affect the foundation:

- authentication flow
- rate limiting
- invite code design
- password policy
- email verification
- audit logs
- authorization helpers

These should not be postponed too far because later refactoring becomes more expensive.

### 6.2 No Rate Limiting

This is one of the most important weaknesses.

Endpoints vulnerable to abuse:

- registration
- credentials login
- invite code join
- group creation

### 6.3 No Abuse Prevention

There is no protection against:

- account spam
- group spam
- invite brute force
- repeated failed login attempts
- oversized payload attempts

### 6.4 No Security Headers Strategy

There is no explicit strategy for:

- CSP
- frame options
- referrer policy
- secure cookies
- production-only HTTPS assumptions

Next.js provides some defaults, but production security should be explicit.

---

## 7. Testing Critique

### 7.1 Build Passing Is Not Testing

The project currently relies heavily on:

```bash
bun run build
```

This catches TypeScript and build errors, but not behavioral bugs.

The invite-code issue is a perfect example: the build passed while the feature was broken.

### 7.2 No Unit Tests

Missing tests for:

- schema validation
- password hashing flow
- group creation
- invite code generation
- authorization rules
- weight calculations later

### 7.3 No Integration Tests

Missing tests for API behavior:

- unauthenticated requests fail
- authenticated user can create group
- non-member cannot access group
- non-owner cannot update/delete group
- invalid invite code fails
- valid invite code succeeds

### 7.4 No E2E Tests

Critical user journeys should have Playwright tests:

- register
- login
- create group
- view dashboard
- join group
- logout

---

## 8. Process Critique

### 8.1 Too Much Was Implemented Before Hardening

The project moved quickly through phases, but quality gates were weak.

A better phase completion rule:

- code compiles
- manual happy path tested
- manual failure path tested
- at least one automated test exists
- implementation plan updated only after verification

### 8.2 Manual Testing Was Late

Manual API tests happened after features were declared complete.

Testing should happen during implementation, not afterward.

### 8.3 Review Findings Should Feed the Plan

The code review and architecture critique should create new tracked work items. Otherwise they become documentation only.

The implementation plan should include:

- Fix invite code model
- Add rate limiting
- Add Auth.js type augmentation
- Introduce repositories
- Add migrations
- Add tests

---

## 9. What Should Be Refactored Before Phase 4

Before adding items, the project should stabilize the foundation.

Recommended refactor sequence:

1. Create shared domain types.
2. Add Auth.js session type augmentation.
3. Add repository layer for users and groups.
4. Add use cases for group operations.
5. Fix invite code properly with a stored `invite_code` column.
6. Add SQLite foreign key enforcement.
7. Add migrations or at least schema versioning.
8. Add rate limiting for auth and invite endpoints.
9. Add integration tests for Phase 2 and Phase 3.
10. Only then start Phase 4 items.

---

## 10. Reassessment of Current Status

Current phase status should be interpreted carefully:

| Phase | Claimed Status | Real Status |
|---|---:|---:|
| Phase 1 Setup | Complete | Mostly complete |
| Phase 2 Auth | Complete | Functional but incomplete security |
| Phase 2.1 Homepage | Complete | Visually complete, not componentized |
| Phase 3 Groups | Complete | Functionally incomplete until invite code is fixed and tested |
| Security | Pending | Should be partially addressed now |
| Testing | Pending | Blocking confidence |

---

## Final Verdict

The work produced so far is useful as a prototype and learning artifact. It proves the app can exist and gives a visual/product direction.

But architecturally, the code is not yet a healthy base for long-term development.

The biggest concern is not aesthetics or framework choice. The biggest concern is weak separation of responsibilities and the absence of executable tests. Without fixing that, every new feature will increase the cost of change and the probability of regressions.

**Recommended decision**: pause feature development after Phase 3 and run a hardening/refactoring phase before implementing Phase 4.
