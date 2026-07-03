import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { itemQueries, groupMemberQueries, groupQueries, generateId, now } from '@/lib/db-utils';

const createItemSchema = z.object({
  group_id: z.string(),
  name: z.string().min(1).max(200),
  quantity: z.number().min(1).max(100).default(1),
  weight: z.number().min(1).max(50000),
  category: z.string().min(1).max(50),
  assigned_to: z.string().optional(),
  override_weight: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const groupId = searchParams.get('group_id');

  if (!groupId) {
    return NextResponse.json({ error: 'group_id required' }, { status: 400 });
  }

  const isMember = groupMemberQueries.isMember.get(groupId, session.user.id);
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = itemQueries.findByGroup.all(groupId);
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { group_id, name, quantity, weight, category, assigned_to, override_weight } = parsed.data;

    const isMember = groupMemberQueries.isMember.get(group_id, session.user.id);
    if (!isMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const group = groupQueries.findById.get(group_id) as any;
    if (group) {
      const currentWeight = (itemQueries.getTotalWeight.get(group_id) as any)?.total || 0;
      const newWeight = currentWeight + (quantity * weight);
      if (newWeight > group.max_weight && !override_weight) {
        return NextResponse.json({ error: 'Would exceed max weight', would_exceed: true, current: currentWeight, max: group.max_weight }, { status: 400 });
      }
    }

    const id = generateId();
    itemQueries.create.run(
      id,
      group_id,
      name,
      quantity,
      weight,
      category,
      assigned_to || null,
      0,
      session.user.id,
      now()
    );

    return NextResponse.json({ id, name, quantity, weight, category, assigned_to }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
