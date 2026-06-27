import type { GroupId, UserId, InviteCode } from '@/lib/types';

export type Group = {
  readonly id: GroupId;
  readonly name: string;
  readonly destination: string;
  readonly date: string;
  readonly maxWeight: number;
  readonly inviteCode: InviteCode;
  readonly ownerId: UserId;
  readonly createdAt: string;
};

export type GroupSummary = {
  readonly id: GroupId;
  readonly name: string;
  readonly destination: string;
  readonly date: string;
  readonly maxWeight: number;
  readonly inviteCode: InviteCode;
  readonly ownerId: UserId;
  readonly memberCount: number;
};

export type GroupRow = {
  readonly id: string;
  readonly name: string;
  readonly destination: string;
  readonly date: string;
  readonly max_weight: number;
  readonly invite_code: string;
  readonly owner_id: string;
  readonly created_at: string;
};
