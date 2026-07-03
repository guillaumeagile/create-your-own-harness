import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { groupQueries, groupMemberQueries } from '@/lib/db-utils';

const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  destination: z.string().optional(),
  trek_date: z.number().optional(),
  max_weight: z.number().min(1000).max(50000).optional(),
});

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const group = groupQueries.findById.get(id) as any;
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const member = groupMemberQueries.isMember.get(id, session.user.id);
  if (!member) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  return NextResponse.json(group);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const group = groupQueries.findById.get(id) as any;
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (group.created_by !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const parsed = updateGroupSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  const { name, destination, trek_date, max_weight } = parsed.data;
  groupQueries.update.run(name ?? group.name, destination ?? group.destination, trek_date ?? group.trek_date, max_weight ?? group.max_weight, id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const group = groupQueries.findById.get(id) as any;
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (group.created_by !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  groupQueries.delete.run(id);
  return NextResponse.json({ ok: true });
}
