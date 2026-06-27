# Security Review

Review an endpoint or feature slice for security issues (GUIDELINES.md §6).

## Questions to answer for every endpoint

1. **Authentication** — Is the user authenticated before any data access?
2. **Authorization** — Is object-level access checked (group membership, ownership)?
3. **Validation** — Is input parsed with Zod at the boundary? Is `unknown` used for external data?
4. **Rate limiting** — Is this endpoint rate-limited? (Required for: registration, login, invite join, group creation)
5. **Brute force** — Can this be enumerated or brute-forced?
6. **Logging** — Are unexpected failures logged with context? Are secrets excluded from logs?
7. **Passwords** — If passwords involved: bcrypt, never logged, never returned?
8. **Invite codes** — Stored as `TEXT UNIQUE NOT NULL`, not derived from IDs?

## Common findings to check

- `(session.user as any).id` — signals missing type augmentation
- Raw SQL in route handlers — belongs in repository
- Missing `requireGroupMember()` before accessing group data
- `catch` block that swallows domain errors and returns 500
- `fetch('/api/...')` from server components — prefer direct use case calls

## Output format

List findings as:
```
CRITICAL | HIGH | MEDIUM | LOW — file:line — description — recommended fix
```

Then summarize: safe to ship? what must be fixed first?
