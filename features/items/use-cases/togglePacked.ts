import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, GroupId, UserId, ItemId } from '@/lib/types';
import type { Item } from '../types';
import { itemRepository } from '../repositories/itemRepository';
import { groupRepository } from '@/features/groups/repositories/groupRepository';

export function togglePacked(
  userId: UserId,
  groupId: GroupId,
  itemId: ItemId
): Result<Item, DomainError> {
  if (!groupRepository.isMember(groupId, userId)) {
    return err({ kind: 'Forbidden', message: 'You are not a member of this group' });
  }

  const maybeItem = itemRepository.findById(itemId);
  if (maybeItem.kind === 'none') {
    return err({ kind: 'NotFound', message: 'Item not found' });
  }

  const updated = itemRepository.togglePacked(itemId);
  if (updated.kind === 'none') {
    return err({ kind: 'PersistenceError', message: 'Failed to update item' });
  }

  return ok(updated.value);
}
