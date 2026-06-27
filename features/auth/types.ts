import type { UserId } from '@/lib/types';

export type User = {
  readonly id: UserId;
  readonly email: string;
  readonly name: string;
  readonly createdAt: string;
};

export type UserRow = {
  readonly id: string;
  readonly email: string;
  readonly password: string;
  readonly name: string;
  readonly created_at: string;
};
