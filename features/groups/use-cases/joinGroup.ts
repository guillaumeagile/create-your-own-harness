import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, UserId, InviteCode } from '@/lib/types';
import type { Group } from '../types';
import { groupRepository } from '../repositories/groupRepository';

export function joinGroup(
  userId: UserId,
  inviteCode: InviteCode
): Result<Group, DomainError> {
  const maybeGroup = groupRepository.findByInviteCode(inviteCode);

  if (maybeGroup.kind === 'none') {
    return err({ kind: 'NotFound', message: 'Invalid invite code' });
  }

  const group = maybeGroup.value;

  if (groupRepository.isMember(group.id, userId)) {
    return err({ kind: 'Conflict', message: 'You are already a member of this group' });
  }

  groupRepository.addMember(group.id, userId);

  return ok(group);
}
