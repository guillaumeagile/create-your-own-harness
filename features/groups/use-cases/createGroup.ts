import { nanoid } from 'nanoid';
import type { Result } from '@/lib/result';
import { ok } from '@/lib/result';
import type { DomainError, GroupId, UserId, InviteCode } from '@/lib/types';
import type { CreateGroupInput } from '../schemas';
import type { Group } from '../types';
import { groupRepository } from '../repositories/groupRepository';

function generateInviteCode(): InviteCode {
  return nanoid(6).toUpperCase() as InviteCode;
}

export function createGroup(
  userId: UserId,
  input: CreateGroupInput
): Result<Group, DomainError> {
  let inviteCode = generateInviteCode();
  let attempts = 0;
  while (groupRepository.inviteCodeExists(inviteCode) && attempts < 10) {
    inviteCode = generateInviteCode();
    attempts++;
  }

  const group = groupRepository.create({
    id: nanoid() as GroupId,
    name: input.name,
    destination: input.destination,
    date: input.date,
    maxWeight: input.maxWeight,
    inviteCode,
    ownerId: userId,
  });

  return ok(group);
}
