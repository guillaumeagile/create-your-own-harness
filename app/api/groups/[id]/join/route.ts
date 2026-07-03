import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { groupQueries, groupMemberQueries, generateId, now } from '@/lib/db-utils';

const joinSchema = z.object({ invite_code: z.string().length(6) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const group = groupQueries.findById.get(id) as any;
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const already = groupMemberQueries.isMember.get(id, session.user.id);
  if (already) return NextResponse.json({ error: 'Already member' }, { status: 400 });
  const body = await req.json();
  const parsed = joinSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Bad code' }, { status: 400 });
  if (parsed.data.invite_code !== id.slice(0, 6)) return NextResponse.json({ error: 'Bad code' }, { status: 400 });
  groupMemberQueries.add.run(generateId(), id, session.user.id, now());
  return NextResponse.json({ ok: true });
}
