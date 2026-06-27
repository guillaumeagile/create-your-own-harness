import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, GroupId, UserId, ItemId } from '@/lib/types';
import { itemRepository } from '../repositories/itemRepository';
import { groupRepository } from '@/features/groups/repositories/groupRepository';

export function deleteItem(
  userId: UserId,
  groupId: GroupId,
  itemId: ItemId
): Result<void, DomainError> {
  if (!groupRepository.isMember(groupId, userId)) {
    return err({ kind: 'Forbidden', message: 'You are not a member of this group' });
  }

  const maybeItem = itemRepository.findById(itemId);
  if (maybeItem.kind === 'none') {
    return err({ kind: 'NotFound', message: 'Item not found' });
  }

  const item = maybeItem.value;
  const group = groupRepository.findById(groupId);

  if (item.createdBy !== userId && (group.kind === 'none' || group.value.ownerId !== userId)) {
    return err({ kind: 'Forbidden', message: 'You can only delete items you created or items in groups you own' });
  }

  itemRepository.delete(itemId);
  return ok(undefined);
}
