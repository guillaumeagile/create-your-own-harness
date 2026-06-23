import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { nanoid } from 'nanoid';

const createGroupSchema = z.object({
  name: z.string().min(2).max(100),
  destination: z.string().optional(),
  trek_date: z.string().optional(),
  max_weight: z.number().min(1000).max(50000).default(15000),
});

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, destination, trek_date, max_weight } = createGroupSchema.parse(body);

    const groupId = nanoid();
    const now = Date.now();
    const userId = (session.user as any).id;

    // Generate invite code (6 characters)
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create group
    db.prepare(
      'INSERT INTO groups (id, name, destination, trek_date, max_weight, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(groupId, name, destination || null, trek_date ? new Date(trek_date).getTime() : null, max_weight, userId, now);

    // Add creator as member
    const memberId = nanoid();
    db.prepare(
      'INSERT INTO group_members (id, group_id, user_id, joined_at) VALUES (?, ?, ?, ?)'
    ).run(memberId, groupId, userId, now);

    return NextResponse.json(
      { 
        message: 'Group created successfully', 
        groupId,
        inviteCode,
      },
      { status: 201 }
    );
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

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const userId = (session.user as any).id;

    const groups = db.prepare(`
      SELECT g.*, 
             (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count,
             (SELECT COUNT(*) FROM items WHERE group_id = g.id AND is_packed = 1) as packed_items,
             (SELECT COUNT(*) FROM items WHERE group_id = g.id) as total_items
      FROM groups g
      INNER JOIN group_members gm ON g.id = gm.group_id
      WHERE gm.user_id = ?
      ORDER BY g.created_at DESC
    `).all(userId) as any[];

    return NextResponse.json({ groups });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
