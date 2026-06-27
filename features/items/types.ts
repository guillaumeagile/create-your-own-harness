import type { ItemId, GroupId, UserId } from '@/lib/types';
import type { ItemCategory } from './schemas';

export type Item = {
  readonly id: ItemId;
  readonly groupId: GroupId;
  readonly name: string;
  readonly quantity: number;
  readonly weight: number;
  readonly category: ItemCategory;
  readonly assignedTo: UserId | null;
  readonly isPacked: boolean;
  readonly createdBy: UserId;
  readonly createdAt: string;
};

export type ItemRow = {
  readonly id: string;
  readonly group_id: string;
  readonly name: string;
  readonly quantity: number;
  readonly weight: number;
  readonly category: string;
  readonly assigned_to: string | null;
  readonly is_packed: number;
  readonly created_by: string;
  readonly created_at: string;
};
