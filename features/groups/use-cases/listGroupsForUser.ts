import type { UserId } from '@/lib/types';
import type { GroupSummary } from '../types';
import { groupRepository } from '../repositories/groupRepository';

export function listGroupsForUser(userId: UserId): readonly GroupSummary[] {
  return groupRepository.listForUser(userId);
}
