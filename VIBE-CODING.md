# Agentic Instructions: Trekking Backpack Planner

## Objective
Build a collaborative web application for a group of friends to prepare and manage a shared backpack for trekking weekends. Each friend can join, add items, check off items, and see what's already packed.

## Technical Stack

### Frontend
- **Framework**: Next.js 16 with App Router
- **Rendering**: Server-Side Rendering (SSR) using React Server Components
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript

### Backend
- **API**: Next.js API Routes (App Router)
- **Persistence**: SQLite with `better-sqlite3` (file-based, no external DB needed)
- **Authentication**: Auth.js (formerly NextAuth.js) v5
- **Security**: Built-in session management, CSRF protection, input validation

## Core Features

### 1. Authentication
- Email/password authentication
- Simple user registration
- Session-based auth with HTTP-only cookies


### 2. Group Management
- Create a trekking group (name, date, destination, max_weight)
- Generate a shareable invite link/code
- Join existing groups via invite code
- List all groups the user belongs to
- Set and adjust maximum backpack weight limit per group

### 3. Backpack Items
- Add items to the group backpack (name, quantity, weight, category, assigned to)
- Mark items as packed/unpacked
- Delete items
- Filter by category (clothing, food, gear, first aid, etc.)
- See who is responsible for each item
- Track total weight of packed items
- Visual indicator when approaching or exceeding max weight

### 4. Real-time Updates
- Optimistic UI updates for better UX
- Server-side validation before persistence


## Architecture

### Database Schema (SQLite)

```sql
-- Users
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- Groups
CREATE TABLE groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  destination TEXT,
  trek_date INTEGER,
  max_weight INTEGER NOT NULL DEFAULT 15000,  -- in grams (15kg default)
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Group Members
CREATE TABLE group_members (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  joined_at INTEGER NOT NULL,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(group_id, user_id)
);

-- Backpack Items
CREATE TABLE items (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
  name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  weight INTEGER NOT NULL,  -- in grams per unit
  category TEXT NOT NULL,
  assigned_to TEXT,
  is_packed INTEGER DEFAULT 0,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);
```

### API Routes Structure

```
app/api/
├── auth/
│   ├── register/route.ts    # POST - Register new user
│   ├── login/route.ts       # POST - Login
│   └── logout/route.ts      # POST - Logout
├── groups/
│   ├── route.ts             # GET (list), POST (create)
│   ├── [id]/route.ts        # GET, PUT, DELETE
│   └── [id]/join/route.ts   # POST (join via invite code)
└── items/
    ├── route.ts             # GET (list), POST (create)
    └── [id]/route.ts        # GET, PUT (toggle packed), DELETE
```

### Pages Structure

```
app/
├── layout.tsx               # Root layout with auth provider
├── page.tsx                 # Landing page
├── login/
│   └── page.tsx             # Login form
├── register/
│   └── page.tsx             # Registration form
├── dashboard/
│   └── page.tsx             # User's groups list
└── groups/
    └── [id]/
        └── page.tsx         # Group detail with backpack items
```

## Security Requirements

1. **Authentication**
    - Password hashing using bcrypt (min 12 rounds)
    - HTTP-only session cookies
    - Secure cookie flag in production
    - SameSite cookie protection

2. **Authorization**
    - Check user belongs to group before accessing group data
    - Check user is group creator before deleting group
    - Validate user can modify items they created or are assigned to

3. **Input Validation**
    - Validate all API inputs using Zod schemas
    - Sanitize user inputs (no XSS)
    - Length limits on text fields
    - Type checking for all parameters

4. **CSRF Protection**
    - Use Next.js built-in CSRF tokens for mutations
    - Validate origin headers

5. **Rate Limiting**
    - Implement rate limiting on auth endpoints
    - Prevent brute force attacks

## Implementation Priority

1. **Phase 1**: Setup
    - Install dependencies (Tailwind, Auth.js, better-sqlite3, Zod, bcrypt)
    - Configure Tailwind CSS
    - Set up SQLite database with migrations
    - Configure Auth.js

2. **Phase 2**: Authentication
    - User registration and login API
    - Auth pages (login, register)
    - Session management middleware

3. **Phase 3**: Groups
    - Create group API and UI
    - Join group via invite code
    - List user's groups

4. **Phase 4**: Items
    - Add items to backpack (with weight)
    - Toggle packed status
    - Delete items
    - Filter by category
    - Calculate and display total weight
    - Warn when approaching max weight (80% threshold)
    - Prevent adding items that would exceed max weight (with override option)

5. **Phase 5**: Polish
    - Real-time updates (polling or SSE)
    - Better UI/UX
    - Error handling
    - Loading states

## UI Guidelines

- Use Tailwind CSS for all styling
- Clean, modern interface with good contrast
- Mobile-responsive design
- Clear visual feedback for actions
- Loading states for async operations
- Error messages inline near relevant fields

## Code Style

- Server Components by default, Client Components only when needed
- Use Zod for runtime validation


## Testing

- Write unit tests for API routes
- Test authentication flows
- Test authorization checks
- Test database operations
- Use xUnit with AwesomeAssertions for any C# code (if added later)

## Notes

- Keep the database file in `data/backpack.db`
- Use environment variables for sensitive data
- The app should work offline (SQLite is local)
- Invite codes can be simple 6-character strings
