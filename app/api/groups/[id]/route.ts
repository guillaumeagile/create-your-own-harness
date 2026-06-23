import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import db from '@/lib/db';

const updateGroupSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  destination: z.string().optional(),
  trek_date: z.string().optional(),
  max_weight: z.number().min(1000).max(50000).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = (session.user as any).id;
    const { id: groupId } = await params;

    // Check if user is a member of the group
    const member = db.prepare(
      'SELECT id FROM group_members WHERE group_id = ? AND user_id = ?'
    ).get(groupId, userId);

    if (!member) {
      return NextResponse.json({ error: 'Not a member of this group' }, { status: 403 });
    }

    const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId) as any;

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    return NextResponse.json({ group });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = (session.user as any).id;
    const { id: groupId } = await params;
    const body = await request.json();
    const updates = updateGroupSchema.parse(body);

    // Check if user is the creator of the group
    const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId) as any;

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    if (group.created_by !== userId) {
      return NextResponse.json({ error: 'Only the creator can update the group' }, { status: 403 });
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (updates.name !== undefined) {
      updateFields.push('name = ?');
      updateValues.push(updates.name);
    }
    if (updates.destination !== undefined) {
      updateFields.push('destination = ?');
      updateValues.push(updates.destination);
    }
    if (updates.trek_date !== undefined) {
      updateFields.push('trek_date = ?');
      updateValues.push(updates.trek_date ? new Date(updates.trek_date).getTime() : null);
    }
    if (updates.max_weight !== undefined) {
      updateFields.push('max_weight = ?');
      updateValues.push(updates.max_weight);
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    updateValues.push(groupId);

    db.prepare(
      `UPDATE groups SET ${updateFields.join(', ')} WHERE id = ?`
    ).run(...updateValues);

    return NextResponse.json({ message: 'Group updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = (session.user as any).id;
    const { id: groupId } = await params;

    // Check if user is the creator of the group
    const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId) as any;

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    if (group.created_by !== userId) {
      return NextResponse.json({ error: 'Only the creator can delete the group' }, { status: 403 });
    }

    // Delete group (cascade will handle related records if we had foreign key constraints set up)
    // For now, we'll delete manually
    db.prepare('DELETE FROM items WHERE group_id = ?').run(groupId);
    db.prepare('DELETE FROM group_members WHERE group_id = ?').run(groupId);
    db.prepare('DELETE FROM groups WHERE id = ?').run(groupId);

    return NextResponse.json({ message: 'Group deleted successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
