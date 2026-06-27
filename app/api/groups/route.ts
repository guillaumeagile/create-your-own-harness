import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/session';
import { toHttpError } from '@/lib/http';
import { createGroupSchema } from '@/features/groups/schemas';
import { createGroup } from '@/features/groups/use-cases/createGroup';
import { listGroupsForUser } from '@/features/groups/use-cases/listGroupsForUser';

export async function GET() {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const groups = listGroupsForUser(authResult.value.id);
  return NextResponse.json(groups);
}

export async function POST(request: Request) {
  const authResult = await requireAuthenticatedUser();
  if (!authResult.ok) return toHttpError(authResult.error);

  const body: unknown = await request.json();
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = createGroup(authResult.value.id, parsed.data);
  if (!result.ok) return toHttpError(result.error);

  return NextResponse.json(result.value, { status: 201 });
}
