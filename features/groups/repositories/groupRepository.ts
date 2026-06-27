import { db } from '@/lib/db';
import type { Option } from '@/lib/result';
import { some, none } from '@/lib/result';
import type { GroupId, UserId, InviteCode } from '@/lib/types';
import type { Group, GroupRow, GroupSummary } from '../types';

function toGroup(row: GroupRow): Group {
  return {
    id: row.id as GroupId,
    name: row.name,
    destination: row.destination,
    date: row.date,
    maxWeight: row.max_weight,
    inviteCode: row.invite_code as InviteCode,
    ownerId: row.owner_id as UserId,
    createdAt: row.created_at,
  };
}

export const groupRepository = {
  create(group: {
    id: GroupId;
    name: string;
    destination: string;
    date: string;
    maxWeight: number;
    inviteCode: InviteCode;
    ownerId: UserId;
  }): Group {
    db.transaction(() => {
      db.prepare(
        'INSERT INTO groups (id, name, destination, date, max_weight, invite_code, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(group.id, group.name, group.destination, group.date, group.maxWeight, group.inviteCode, group.ownerId);

      db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, group.ownerId);
    })();

    return { ...group, createdAt: new Date().toISOString() };
  },

  findById(id: GroupId): Option<Group> {
    const row = db.prepare('SELECT * FROM groups WHERE id = ?').get(id) as GroupRow | undefined;
    return row ? some(toGroup(row)) : none;
  },

  findByInviteCode(code: InviteCode): Option<Group> {
    const row = db.prepare('SELECT * FROM groups WHERE invite_code = ?').get(code) as GroupRow | undefined;
    return row ? some(toGroup(row)) : none;
  },

  listForUser(userId: UserId): readonly GroupSummary[] {
    const rows = db.prepare(`
      SELECT g.*, COUNT(m2.user_id) as member_count
      FROM groups g
      JOIN group_members m ON m.group_id = g.id AND m.user_id = ?
      JOIN group_members m2 ON m2.group_id = g.id
      GROUP BY g.id
      ORDER BY g.created_at DESC
    `).all(userId) as Array<GroupRow & { member_count: number }>;

    return rows.map(row => ({
      id: row.id as GroupId,
      name: row.name,
      destination: row.destination,
      date: row.date,
      maxWeight: row.max_weight,
      inviteCode: row.invite_code as InviteCode,
      ownerId: row.owner_id as UserId,
      memberCount: row.member_count,
    }));
  },

  isMember(groupId: GroupId, userId: UserId): boolean {
    const row = db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(groupId, userId);
    return row !== undefined;
  },

  addMember(groupId: GroupId, userId: UserId): void {
    db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(groupId, userId);
  },

  inviteCodeExists(code: InviteCode): boolean {
    const row = db.prepare('SELECT 1 FROM groups WHERE invite_code = ?').get(code);
    return row !== undefined;
  },
} as const;
