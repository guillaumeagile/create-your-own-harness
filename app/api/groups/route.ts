import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { groupQueries, groupMemberQueries, generateId, now } from '@/lib/db-utils';

const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  destination: z.string().optional(),
  trek_date: z.number().optional(),
  max_weight: z.number().min(1000).max(50000).default(15000),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const groups = groupMemberQueries.findByUser.all(session.user.id);
  return NextResponse.json(groups);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
  const { name, destination, trek_date, max_weight } = parsed.data;
  const id = generateId();
  groupQueries.create.run(id, name, destination || null, trek_date || null, max_weight, session.user.id, now());
  groupMemberQueries.add.run(generateId(), id, session.user.id, now());
  return NextResponse.json({ id, name, destination, trek_date, max_weight }, { status: 201 });
}
