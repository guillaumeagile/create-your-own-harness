import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createGroup } from '../use-cases/createGroup';
import * as groupRepo from '../repositories/groupRepository';
import type { UserId } from '@/lib/types';

vi.mock('../repositories/groupRepository', () => ({
  groupRepository: {
    inviteCodeExists: vi.fn(() => false),
    create: vi.fn((g) => ({ ...g, createdAt: '2024-01-01T00:00:00.000Z' })),
  },
}));

const userId = 'user-1' as UserId;
const validInput = {
  name: 'Weekend Trek',
  destination: 'Vercors',
  date: '2024-07-15',
  maxWeight: 15,
};

describe('createGroup', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a group and returns it', () => {
    const result = createGroup(userId, validInput);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.name).toBe('Weekend Trek');
    expect(result.value.ownerId).toBe(userId);
    expect(result.value.inviteCode).toHaveLength(6);
  });

  it('generates a unique invite code', () => {
    const inviteCodeExists = vi.spyOn(groupRepo.groupRepository, 'inviteCodeExists')
      .mockReturnValueOnce(true)
      .mockReturnValueOnce(true)
      .mockReturnValue(false);

    const result = createGroup(userId, validInput);

    expect(result.ok).toBe(true);
    expect(inviteCodeExists).toHaveBeenCalledTimes(3);
  });

  it('assigns the creator as owner', () => {
    const result = createGroup(userId, validInput);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.ownerId).toBe(userId);
  });
});
