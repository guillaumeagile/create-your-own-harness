import db from './db';
import { randomUUID } from 'crypto';

export const generateId = () => randomUUID();

export const now = () => Math.floor(Date.now() / 1000);

export const userQueries = {
  create: db.prepare(`
    INSERT INTO users (id, email, password_hash, name, created_at)
    VALUES (?, ?, ?, ?, ?)
  `),
  findByEmail: db.prepare(`
    SELECT * FROM users WHERE email = ?
  `),
  findById: db.prepare(`
    SELECT * FROM users WHERE id = ?
  `),
};

export const groupQueries = {
  create: db.prepare(`
    INSERT INTO groups (id, name, destination, trek_date, max_weight, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  findById: db.prepare(`
    SELECT * FROM groups WHERE id = ?
  `),
  findByCreator: db.prepare(`
    SELECT * FROM groups WHERE created_by = ?
  `),
  update: db.prepare(`
    UPDATE groups SET name = ?, destination = ?, trek_date = ?, max_weight = ?
    WHERE id = ?
  `),
  delete: db.prepare(`
    DELETE FROM groups WHERE id = ?
  `),
};

export const groupMemberQueries = {
  add: db.prepare(`
    INSERT INTO group_members (id, group_id, user_id, joined_at)
    VALUES (?, ?, ?, ?)
  `),
  findByGroup: db.prepare(`
    SELECT gm.*, u.name, u.email
    FROM group_members gm
    JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ?
  `),
  findByUser: db.prepare(`
    SELECT gm.*, g.name as group_name, g.destination, g.trek_date, g.max_weight
    FROM group_members gm
    JOIN groups g ON gm.group_id = g.id
    WHERE gm.user_id = ?
  `),
  remove: db.prepare(`
    DELETE FROM group_members WHERE group_id = ? AND user_id = ?
  `),
  isMember: db.prepare(`
    SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?
  `),
};

export const itemQueries = {
  create: db.prepare(`
    INSERT INTO items (id, group_id, name, quantity, weight, category, assigned_to, is_packed, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  findById: db.prepare(`
    SELECT * FROM items WHERE id = ?
  `),
  findByGroup: db.prepare(`
    SELECT i.*, u.name as assigned_to_name
    FROM items i
    LEFT JOIN users u ON i.assigned_to = u.id
    WHERE i.group_id = ?
  `),
  update: db.prepare(`
    UPDATE items SET name = ?, quantity = ?, weight = ?, category = ?, assigned_to = ?
    WHERE id = ?
  `),
  togglePacked: db.prepare(`
    UPDATE items SET is_packed = ? WHERE id = ?
  `),
  delete: db.prepare(`
    DELETE FROM items WHERE id = ?
  `),
  getTotalWeight: db.prepare(`
    SELECT SUM(quantity * weight) as total
    FROM items
    WHERE group_id = ? AND is_packed = 1
  `),
};
