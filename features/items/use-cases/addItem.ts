import { nanoid } from 'nanoid';
import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, GroupId, UserId, ItemId } from '@/lib/types';
import type { AddItemInput } from '../schemas';
import type { Item } from '../types';
import { itemRepository } from '../repositories/itemRepository';
import { groupRepository } from '@/features/groups/repositories/groupRepository';

export function addItem(
  userId: UserId,
  groupId: GroupId,
  input: AddItemInput
): Result<Item, DomainError> {
  if (!groupRepository.isMember(groupId, userId)) {
    return err({ kind: 'Forbidden', message: 'You are not a member of this group' });
  }

  const group = groupRepository.findById(groupId);
  if (group.kind === 'none') {
    return err({ kind: 'NotFound', message: 'Group not found' });
  }

  const currentWeight = itemRepository.totalWeightForGroup(groupId);
  const newItemWeight = input.weight * input.quantity;

  if (currentWeight + newItemWeight > group.value.maxWeight) {
    return err({
      kind: 'ValidationFailed',
      message: `Adding this item would exceed the group's max weight of ${group.value.maxWeight}kg`,
    });
  }

  const item = itemRepository.create({
    id: nanoid() as ItemId,
    groupId,
    name: input.name,
    quantity: input.quantity,
    weight: input.weight,
    category: input.category,
    assignedTo: input.assignedTo ? (input.assignedTo as UserId) : null,
    createdBy: userId,
  });

  return ok(item);
}
