import { db } from '@/lib/db';
import type { Option } from '@/lib/result';
import { some, none } from '@/lib/result';
import type { ItemId, GroupId, UserId } from '@/lib/types';
import type { Item, ItemRow } from '../types';
import type { ItemCategory } from '../schemas';

function toItem(row: ItemRow): Item {
  return {
    id: row.id as ItemId,
    groupId: row.group_id as GroupId,
    name: row.name,
    quantity: row.quantity,
    weight: row.weight,
    category: row.category as ItemCategory,
    assignedTo: row.assigned_to ? (row.assigned_to as UserId) : null,
    isPacked: row.is_packed === 1,
    createdBy: row.created_by as UserId,
    createdAt: row.created_at,
  };
}

export const itemRepository = {
  create(item: {
    id: ItemId;
    groupId: GroupId;
    name: string;
    quantity: number;
    weight: number;
    category: ItemCategory;
    assignedTo: UserId | null;
    createdBy: UserId;
  }): Item {
    db.prepare(`
      INSERT INTO items (id, group_id, name, quantity, weight, category, assigned_to, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(item.id, item.groupId, item.name, item.quantity, item.weight, item.category, item.assignedTo, item.createdBy);

    return { ...item, isPacked: false, createdAt: new Date().toISOString() };
  },

  findById(id: ItemId): Option<Item> {
    const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as ItemRow | undefined;
    return row ? some(toItem(row)) : none;
  },

  listForGroup(groupId: GroupId): readonly Item[] {
    const rows = db.prepare('SELECT * FROM items WHERE group_id = ? ORDER BY created_at ASC').all(groupId) as ItemRow[];
    return rows.map(toItem);
  },

  togglePacked(id: ItemId): Option<Item> {
    db.prepare('UPDATE items SET is_packed = CASE WHEN is_packed = 1 THEN 0 ELSE 1 END WHERE id = ?').run(id);
    return this.findById(id);
  },

  delete(id: ItemId): void {
    db.prepare('DELETE FROM items WHERE id = ?').run(id);
  },

  totalWeightForGroup(groupId: GroupId): number {
    const row = db.prepare('SELECT COALESCE(SUM(weight * quantity), 0) as total FROM items WHERE group_id = ?').get(groupId) as { total: number };
    return row.total;
  },
} as const;
