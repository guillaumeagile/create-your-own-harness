import { describe, it, expect, vi, beforeEach } from 'vitest';
import { joinGroup } from '../use-cases/joinGroup';
import { groupRepository } from '../repositories/groupRepository';
import type { UserId, GroupId, InviteCode } from '@/lib/types';
import type { Group } from '../types';

vi.mock('../repositories/groupRepository', () => ({
  groupRepository: {
    findByInviteCode: vi.fn(),
    isMember: vi.fn(),
    addMember: vi.fn(),
  },
}));

const userId = 'user-2' as UserId;
const inviteCode = 'ABC123' as InviteCode;

const fakeGroup: Group = {
  id: 'group-1' as GroupId,
  name: 'Weekend Trek',
  destination: 'Vercors',
  date: '2024-07-15',
  maxWeight: 15,
  inviteCode,
  ownerId: 'user-1' as UserId,
  createdAt: '2024-01-01T00:00:00.000Z',
};

describe('joinGroup', () => {
  beforeEach(() => vi.clearAllMocks());

  it('joins a group with a valid invite code', () => {
    vi.mocked(groupRepository.findByInviteCode).mockReturnValue({ kind: 'some', value: fakeGroup });
    vi.mocked(groupRepository.isMember).mockReturnValue(false);

    const result = joinGroup(userId, inviteCode);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.id).toBe(fakeGroup.id);
    expect(groupRepository.addMember).toHaveBeenCalledWith(fakeGroup.id, userId);
  });

  it('returns an error when the invite code does not exist', () => {
    vi.mocked(groupRepository.findByInviteCode).mockReturnValue({ kind: 'none' });

    const result = joinGroup(userId, inviteCode);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('NotFound');
  });

  it('returns an error when the user is already a member', () => {
    vi.mocked(groupRepository.findByInviteCode).mockReturnValue({ kind: 'some', value: fakeGroup });
    vi.mocked(groupRepository.isMember).mockReturnValue(true);

    const result = joinGroup(userId, inviteCode);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('Conflict');
  });

  it('does not add the member when already in the group', () => {
    vi.mocked(groupRepository.findByInviteCode).mockReturnValue({ kind: 'some', value: fakeGroup });
    vi.mocked(groupRepository.isMember).mockReturnValue(true);

    joinGroup(userId, inviteCode);

    expect(groupRepository.addMember).not.toHaveBeenCalled();
  });
});
