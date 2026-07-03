# Code Review - Trekking Backpack Planner

## Overall Assessment
**Status: NOT SATISFIED**

The application builds and runs, but contains several critical bugs and security concerns that should be addressed before production use.

---

## Critical Issues

### 1. Foreign Key Constraints Not Enforced
**File:** `lib/db.ts`
**Severity:** Critical

SQLite does not enforce FOREIGN KEY constraints by default. The schema defines foreign keys but they are not enforced, allowing orphaned records.

**Fix:**
```typescript
db.pragma('foreign_keys = ON');
```
Add this after line 14 (after `journal_mode = WAL`).

**Impact:** Can create items referencing non-existent groups, assign items to non-existent users, etc.

---

### 2. Weight Check Logic Bug
**File:** `app/api/items/route.ts` (line 61)
**Severity:** Critical

The weight limit check only sums items where `is_packed = 1`, but new items are created with `is_packed = 0`. This means the weight limit check is ineffective - users can add unlimited unpacked items.

**Current:**
```typescript
const currentWeight = (itemQueries.getTotalWeight.get(group_id) as any)?.total || 0;
```

**Fix:** Update `getTotalWeight` query to sum all items, not just packed ones:
```typescript
getTotalWeight: db.prepare(`
  SELECT SUM(quantity * weight) as total
  FROM items
  WHERE group_id = ?
`),
```

**Impact:** Weight limit enforcement is broken.

---

### 3. Race Condition in Group Creation
**File:** `app/api/groups/route.ts` (lines 34-35)
**Severity:** Critical

Group creation and adding the creator as member are two separate operations. If the second fails, the group exists without the creator as a member.

**Current:**
```typescript
groupQueries.create.run(id, name, destination || null, trek_date || null, max_weight, session.user.id, now());
groupMemberQueries.add.run(generateId(), id, session.user.id, now());
```

**Fix:** Use a transaction:
```typescript
const transaction = db.transaction(() => {
  groupQueries.create.run(id, name, destination || null, trek_date || null, max_weight, session.user.id, now());
  groupMemberQueries.add.run(generateId(), id, session.user.id, now());
});
transaction();
```

**Impact:** Inconsistent state, user cannot access their own group.

---

## Medium Issues

### 4. No `assigned_to` Validation
**File:** `app/api/items/route.ts`
**Severity:** Medium

Items can be assigned to any user ID without checking if the user exists or is a group member.

**Fix:** Add validation:
```typescript
if (assigned_to) {
  const assigneeExists = userQueries.findById.get(assigned_to);
  const assigneeIsMember = groupMemberQueries.isMember.get(group_id, assigned_to);
  if (!assigneeExists || !assigneeIsMember) {
    return NextResponse.json({ error: 'Invalid assignee' }, { status: 400 });
  }
}
```

---

### 5. Generic Error Handling
**Severity:** Medium

All catch blocks return generic "Internal server error" without logging. This makes debugging impossible in production.

**Example:**
```typescript
} catch (error) {
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
```

**Fix:** Log errors and consider returning more specific error messages for client debugging (without exposing sensitive data).

---

### 6. Session User Existence Not Validated
**Severity:** Medium

Auth checks `session?.user?.id` but don't verify the user still exists in the database. A deleted user with a valid session token could still access the app.

**Fix:** Add user existence check in auth middleware or at the start of each protected route.

---

## Low Issues

### 7. Type Safety Bypassed
**Severity:** Low

Using `as any` casts throughout defeats TypeScript's type checking purpose.

**Examples:**
- `lib/auth.ts` line 26
- `app/api/groups/[id]/route.ts` lines 17, 28, 43
- `app/api/groups/[id]/join/route.ts` line 12
- `app/api/items/[id]/route.ts` lines 28, 51, 102
- `app/api/items/route.ts` lines 59, 61

**Fix:** Define proper TypeScript interfaces for database records instead of using `as any`.

---

### 8. No Rate Limiting
**Severity:** Low

Per VIBE-CODING.md spec, rate limiting should be implemented but is not present. This could allow brute force attacks on auth endpoints.

---

### 9. Missing Input Sanitization
**Severity:** Low

While Zod validates input types, there's no sanitization for potential XSS in user-provided strings (name, destination, category).

---

## Positive Aspects

- Clean separation of concerns (db layer, auth layer, API routes)
- Proper use of Zod for input validation
- Authentication and authorization checks are present
- Database schema is well-designed with appropriate constraints
- Weight tracking UI with visual indicators is implemented
- Invite code system is simple and effective

---

## Recommendations

1. **Immediate:** Fix critical issues #1, #2, #3
2. **Short-term:** Address medium issues #4, #5, #6
3. **Long-term:** Remove `as any` casts, add proper TypeScript types, implement rate limiting
4. **Testing:** Add unit tests for database operations and API endpoints
5. **Logging:** Implement proper logging for debugging and monitoring

---

## Security Considerations

- NEXTAUTH_SECRET is hardcoded in dev command - should use environment variable
- No CSRF protection beyond NextAuth's built-in session management
- No input sanitization for XSS
- Rate limiting missing
- Database connection is not pooled (single connection for all requests)

---

## Code Quality

- Code is functional but not production-ready
- Extensive use of `as any` indicates incomplete type definitions
- Error handling is too generic
- No logging strategy
- No tests

**Verdict:** The codebase is a good prototype/MVP but requires significant hardening before production deployment.
