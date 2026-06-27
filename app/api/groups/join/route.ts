import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/session';
import { toHttpError } from '@/lib/http';
import { joinGroupSchema } from '@/features/groups/schemas';
import { joinGroup } from '@/features/groups/use-cases/joinGroup';
import type { InviteCode } from '@/lib/types';

export async function POST(request: Request) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const body: unknown = await request.json();
  const parsed = joinGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = joinGroup(authResult.value.id, parsed.data.inviteCode as InviteCode);
  if (!result.ok) return toHttpError(result.error);

  return NextResponse.json(result.value, { status: 200 });
}
