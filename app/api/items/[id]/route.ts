import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { itemQueries, groupMemberQueries } from '@/lib/db-utils';

const updateItemSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  quantity: z.number().min(1).max(100).optional(),
  weight: z.number().min(1).max(50000).optional(),
  category: z.string().min(1).max(50).optional(),
  assigned_to: z.string().optional(),
});

const toggleSchema = z.object({
  is_packed: z.number().min(0).max(1),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const item = itemQueries.findById.get(id) as any;
  if (!item) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const isMember = groupMemberQueries.isMember.get(item.group_id, session.user.id);
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json(item);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const item = itemQueries.findById.get(id) as any;
  if (!item) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  const isMember = groupMemberQueries.isMember.get(item.group_id, session.user.id);
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    
    if (body.is_packed !== undefined) {
      const parsed = toggleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
      }
      itemQueries.togglePacked.run(parsed.data.is_packed, id);
    } else {
      const parsed = updateItemSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
      }
      const { name, quantity, weight, category, assigned_to } = parsed.data;
      itemQueries.update.run(
        name ?? item.name,
        quantity ?? item.quantity,
        weight ?? item.weight,
        category ?? item.category,
        assigned_to ?? item.assigned_to,
        id
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const item = itemQueries.findById.get(id) as any;
  if (!item) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  if (item.created_by !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    itemQueries.delete.run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
