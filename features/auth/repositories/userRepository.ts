import { db } from '@/lib/db';
import type { Option } from '@/lib/result';
import { some, none } from '@/lib/result';
import type { UserId } from '@/lib/types';
import type { User, UserRow } from '../types';

function toUser(row: UserRow): User {
  return {
    id: row.id as UserId,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  };
}

export const userRepository = {
  findByEmail(email: string): Option<UserRow> {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    return row ? some(row) : none;
  },

  findById(id: UserId): Option<User> {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row ? some(toUser(row)) : none;
  },

  create(id: UserId, email: string, hashedPassword: string, name: string): User {
    db.prepare('INSERT INTO users (id, email, password, name) VALUES (?, ?, ?, ?)').run(
      id, email, hashedPassword, name
    );
    return { id, email, name, createdAt: new Date().toISOString() };
  },

  emailExists(email: string): boolean {
    const row = db.prepare('SELECT 1 FROM users WHERE email = ?').get(email);
    return row !== undefined;
  },
} as const;
