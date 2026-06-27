import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/session';
import { toHttpError } from '@/lib/http';
import { togglePacked } from '@/features/items/use-cases/togglePacked';
import { deleteItem } from '@/features/items/use-cases/deleteItem';
import type { GroupId, ItemId } from '@/lib/types';

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ groupId: string; itemId: string }> }
) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const { groupId, itemId } = await params;
  const result = togglePacked(authResult.value.id, groupId as GroupId, itemId as ItemId);
  if (!result.ok) return toHttpError(result.error);

  return NextResponse.json(result.value);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ groupId: string; itemId: string }> }
) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const { groupId, itemId } = await params;
  const result = deleteItem(authResult.value.id, groupId as GroupId, itemId as ItemId);
  if (!result.ok) return toHttpError(result.error);

  return new NextResponse(null, { status: 204 });
}
