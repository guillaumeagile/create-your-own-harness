import { db } from './db';

db.exec(`
  CREATE TABLE IF NOT EXISTS _migrations (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT    NOT NULL UNIQUE,
    run_at TEXT  NOT NULL DEFAULT (datetime('now'))
  )
`);

const migrations: Array<{ name: string; sql: string }> = [
  {
    name: '001_users',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id         TEXT PRIMARY KEY,
        email      TEXT NOT NULL UNIQUE,
        password   TEXT NOT NULL,
        name       TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `,
  },
  {
    name: '002_groups',
    sql: `
      CREATE TABLE IF NOT EXISTS groups (
        id          TEXT PRIMARY KEY,
        name        TEXT NOT NULL,
        destination TEXT NOT NULL,
        date        TEXT NOT NULL,
        max_weight  REAL NOT NULL,
        invite_code TEXT NOT NULL UNIQUE,
        owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at  TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_groups_invite_code ON groups(invite_code);
    `,
  },
  {
    name: '003_group_members',
    sql: `
      CREATE TABLE IF NOT EXISTS group_members (
        group_id   TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
        user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        joined_at  TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (group_id, user_id)
      );
      CREATE INDEX IF NOT EXISTS idx_group_members_user_id  ON group_members(user_id);
      CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
    `,
  },
  {
    name: '004_items',
    sql: `
      CREATE TABLE IF NOT EXISTS items (
        id          TEXT PRIMARY KEY,
        group_id    TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
        name        TEXT NOT NULL,
        quantity    INTEGER NOT NULL DEFAULT 1,
        weight      REAL NOT NULL,
        category    TEXT NOT NULL,
        assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
        is_packed   INTEGER NOT NULL DEFAULT 0,
        created_by  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at  TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_items_group_id ON items(group_id);
      CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
    `,
  },
];

const alreadyRun = new Set(
  (db.prepare('SELECT name FROM _migrations').all() as Array<{ name: string }>).map(r => r.name)
);

const insertMigration = db.prepare('INSERT INTO _migrations (name) VALUES (?)');

for (const migration of migrations) {
  if (alreadyRun.has(migration.name)) continue;
  db.transaction(() => {
    db.exec(migration.sql);
    insertMigration.run(migration.name);
  })();
  console.log(`Migration applied: ${migration.name}`);
}
