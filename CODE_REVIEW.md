# Code Review - Trekking Backpack Planner

**Date**: 2026-06-23  
**Status**: Phase 1, 2, 2.1, 3 Completed  
**Overall Assessment**: Functional but not production-ready

---

## Critical Issues

### 1. Invite Code Bug 🔴
**Location**: `app/api/groups/route.ts` line 29  
**Severity**: Critical - Feature completely broken

```typescript
// Current (BROKEN)
const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
```

**Problem**: 
- Invite code is generated randomly but never stored in database
- Join API searches by `SUBSTR(id, 1, 6)` which is completely different
- Users receive a code that will never work

**Impact**: "Join with code" feature is non-functional

**Fix**:
```typescript
// Option 1: Use first 6 chars of group ID (simpler, already used in detail page)
const inviteCode = groupId.substring(0, 6).toUpperCase();

// Option 2: Store invite code in database (requires migration)
// Add invite_code column to groups table
```

---

## Security Issues

### 2. No Rate Limiting 🔴
**Affected Endpoints**:
- `/api/auth/register` - Account spam
- `/api/auth/login` - Brute force attacks
- `/api/groups/join` - Brute force on 6-char codes (36^6 ≈ 2B combinations)
- `/api/groups` - Group spam

**Impact**: Vulnerable to DoS and credential stuffing

**Recommendation**: Implement rate limiting using:
- `upstash/ratelimit` or Redis
- Express middleware or Next.js middleware
- Limits: 5 req/min for auth, 10 req/min for groups

### 3. No Email Verification 🟡
**Location**: `app/api/auth/register/route.ts`

**Problem**:
- Anyone can register with any email
- No confirmation required
- Can impersonate others

**Impact**: Account takeover risk, spam accounts

**Recommendation**: 
- Send verification email (Resend, SendGrid)
- Require email confirmation before login
- Add `email_verified` column to users table

### 4. XSS Vulnerability 🟡
**Location**: All user input fields

**Problem**:
- Zod validates format but doesn't sanitize
- User-controlled content displayed without sanitization
- Group names, destinations, item names could contain scripts

**Recommendation**:
- Use `dompurify` for sanitization
- React auto-escapes by default, but be careful with `dangerouslySetInnerHTML`
- Validate and sanitize on both client and server

### 5. Weak Session Configuration 🟡
**Location**: `lib/auth.ts`

**Problem**:
- No explicit session max age
- No secure cookie configuration for production
- No CSRF token validation (NextAuth handles but not tested)

**Recommendation**:
```typescript
session: {
  strategy: 'jwt',
  maxAge: 30 * 24 * 60 * 60, // 30 days
},
cookies: {
  sessionToken: {
    name: 'next-auth.session-token',
    options: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
},
```

---

## Code Quality Issues

### 6. Type Safety 🟡
**Location**: Multiple files

**Problem**: Extensive use of `any` type
```typescript
const userId = (session.user as any).id;
const group = db.prepare(...).get(groupId) as any;
```

**Impact**: Loses TypeScript benefits, runtime errors possible

**Recommendation**:
```typescript
// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
    };
  }
}

// Create proper interfaces
interface Group {
  id: string;
  name: string;
  destination: string | null;
  trek_date: number | null;
  max_weight: number;
  created_by: string;
  created_at: number;
}
```

### 7. No Repository Pattern 🟡
**Location**: All API routes

**Problem**:
- SQL queries directly in route handlers
- Business logic mixed with HTTP layer
- Code duplication (prepare, get, run patterns)

**Recommendation**:
```typescript
// lib/repositories/groupRepository.ts
export const groupRepository = {
  create: (data: CreateGroupDTO) => { /* ... */ },
  findById: (id: string) => { /* ... */ },
  findByUserId: (userId: string) => { /* ... */ },
  // ...
};
```

### 8. No Error Logging 🟡
**Location**: All API routes

**Problem**:
- Errors only returned to client
- No server-side logging
- Difficult to debug production issues

**Recommendation**:
```typescript
import { logger } from '@/lib/logger';

catch (error) {
  logger.error('Group creation failed', { error, userId });
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}
```

### 9. No Input Sanitization 🟡
**Location**: All user inputs

**Problem**:
- Only Zod validation (format)
- No sanitization of special characters
- SQL injection risk (mitigated by prepared statements but still risky)

**Recommendation**:
- Use `validator.js` for sanitization
- Trim whitespace
- Normalize strings (NFKC)

---

## Frontend Issues

### 10. No Error Boundaries 🟡
**Location**: All client components

**Problem**:
- Unhandled errors crash entire page
- No graceful degradation
- Poor UX

**Recommendation**: Add React Error Boundaries

### 11. No Loading States 🟡
**Location**: Server components with fetch

**Problem**:
- `getUserGroups` in dashboard has no loading state
- Users see blank screen during fetch
- No skeleton loading

**Recommendation**:
```typescript
const groups = await getUserGroups(userId);
// Add Suspense boundary with loading skeleton
```

### 12. No Client-side Validation 🟡
**Location**: Forms

**Problem**:
- Validation only on server submit
- Poor UX (round trip for validation errors)
- Unnecessary server load

**Recommendation**: Add Zod validation on client with `react-hook-form` + `@hookform/resolvers`

### 13. No Debounce 🟡
**Location**: Search/filter inputs (future)

**Problem**:
- Every keystroke triggers request
- Unnecessary server load

**Recommendation**: Use `useDebounce` hook

---

## Testing Issues

### 14. No Tests 🔴
**Location**: Entire codebase

**Problem**:
- Zero test coverage
- No unit tests
- No integration tests
- No E2E tests

**Impact**: Refactoring is dangerous, regressions likely

**Recommendation**:
- Add Vitest for unit tests
- Add Playwright for E2E tests
- Test critical paths: auth, group CRUD, item management

---

## Database Issues

### 15. No Foreign Key Constraints 🟡
**Location**: `lib/db.ts`

**Problem**:
- SQLite foreign keys defined but not enforced
- Can orphan records
- Data integrity risk

**Recommendation**:
```typescript
db.pragma('foreign_keys = ON');
```

### 16. No Migrations 🟡
**Location**: Database initialization

**Problem**:
- Schema created on every startup
- No version control
- Difficult to update schema in production

**Recommendation**: Use migration tool (Prisma, Drizzle, or custom)

### 17. No Indexes 🟡
**Location**: Database schema

**Problem**:
- No indexes on frequently queried columns
- Performance degradation as data grows

**Recommendation**:
```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);
CREATE INDEX idx_items_group_id ON items(group_id);
```

---

## Performance Issues

### 18. N+1 Query Problem 🟡
**Location**: `app/api/groups/route.ts` GET endpoint

**Problem**:
```typescript
SELECT g.*, 
       (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count,
       (SELECT COUNT(*) FROM items WHERE group_id = g.id AND is_packed = 1) as packed_items,
       (SELECT COUNT(*) FROM items WHERE group_id = g.id) as total_items
FROM groups g
```

**Impact**: Multiple subqueries per group

**Recommendation**: Use JOINs or separate queries with aggregation

### 19. No Caching 🟡
**Location**: All API routes

**Problem**:
- Every request hits database
- No cache headers
- No CDN caching for static data

**Recommendation**:
- Add Redis cache for frequently accessed data
- Set appropriate cache headers
- Consider SWR for client-side caching

---

## Configuration Issues

### 20. Hardcoded Values 🟡
**Location**: Multiple files

**Problem**:
```typescript
const inviteCode = groupId.substring(0, 6).toUpperCase(); // Magic number 6
max_weight: z.number().min(1000).max(50000) // Magic numbers
```

**Recommendation**: Use constants
```typescript
const INVITE_CODE_LENGTH = 6;
const MIN_WEIGHT_GRAMS = 1000;
const MAX_WEIGHT_GRAMS = 50000;
```

### 21. Environment Variables Not Validated 🟡
**Location**: Application startup

**Problem**:
- No validation of required env vars
- App may crash in production with missing vars

**Recommendation**: Use `zod` to validate env vars at startup

---

## Documentation Issues

### 22. No API Documentation 🟡
**Location**: API routes

**Problem**:
- No OpenAPI/Swagger spec
- No JSDoc comments
- Difficult for other developers

**Recommendation**: Add OpenAPI spec or JSDoc

### 23. No README 🟡
**Location**: Project root

**Problem**:
- No setup instructions
- No architecture overview
- No contribution guidelines

**Recommendation**: Add comprehensive README

---

## Positive Aspects

✅ **Good**:
- Modern tech stack (Next.js 16, TypeScript, Tailwind)
- Consistent code style
- Mobile-first responsive design
- Proper use of Zod for validation
- Clean component structure
- Server actions for mutations
- Proper error handling (status codes)

✅ **Security**:
- Password hashing with bcrypt (12 rounds)
- JWT sessions
- Protected routes
- SQL prepared statements (prevents injection)

---

## Priority Fixes

### Must Fix Before Production:
1. **Invite code bug** - Feature completely broken
2. **Rate limiting** - Security vulnerability
3. **Email verification** - Security/abuse risk
4. **Add tests** - Maintainability

### Should Fix:
5. Type safety improvements
6. Repository pattern
7. Error logging
8. Database migrations
9. Foreign key enforcement

### Nice to Have:
10. API documentation
11. Performance optimizations
12. Caching strategy
13. Monitoring/alerting

---

## Recommendations for Next Phases

### Phase 4 (Items):
- Add item CRUD with proper types
- Implement weight calculation with caching
- Add category filtering with indexes
- Consider optimistic UI updates

### Phase 5 (Polish):
- Add comprehensive error boundaries
- Implement proper loading states
- Add form validation on client
- Add E2E tests with Playwright
- Add monitoring (Sentry, LogRocket)

### Security Phase:
- Implement rate limiting
- Add email verification
- Add 2FA option
- Implement audit logging
- Add security headers (helmet)

---

## Conclusion

The application is **functional for development** but **not production-ready**. The core features work, but critical security vulnerabilities (rate limiting, email verification) and functional bugs (invite code) must be addressed before deploying to production.

**Estimated effort to reach production-ready**: 2-3 weeks of focused work on security, testing, and infrastructure.
