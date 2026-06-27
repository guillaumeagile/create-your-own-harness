import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/session';
import { toHttpError } from '@/lib/http';
import { addItemSchema } from '@/features/items/schemas';
import { addItem } from '@/features/items/use-cases/addItem';
import { itemRepository } from '@/features/items/repositories/itemRepository';
import { groupRepository } from '@/features/groups/repositories/groupRepository';
import type { GroupId } from '@/lib/types';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const { groupId } = await params;
  const gId = groupId as GroupId;

  if (!groupRepository.isMember(gId, authResult.value.id)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = itemRepository.listForGroup(gId);
  const totalWeight = itemRepository.totalWeightForGroup(gId);
  const group = groupRepository.findById(gId);
  const maxWeight = group.kind === 'some' ? group.value.maxWeight : 0;

  return NextResponse.json({ items, totalWeight, maxWeight });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const { groupId } = await params;
  const body: unknown = await request.json();
  const parsed = addItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = addItem(authResult.value.id, groupId as GroupId, parsed.data);
  if (!result.ok) return toHttpError(result.error);

  return NextResponse.json(result.value, { status: 201 });
}
