import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { nanoid } from 'nanoid';

const joinGroupSchema = z.object({
  inviteCode: z.string().length(6).toUpperCase(),
});

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { inviteCode } = joinGroupSchema.parse(body);

    const userId = (session.user as any).id;

    // Find group by invite code (we'll store invite code in the group table or use a separate mapping)
    // For simplicity, let's use the first 6 chars of the group ID as invite code
    const group = db.prepare('SELECT * FROM groups WHERE SUBSTR(id, 1, 6) = ?').get(inviteCode) as any;

    if (!group) {
      return NextResponse.json(
        { error: 'Invalid invite code' },
        { status: 404 }
      );
    }

    // Check if user is already a member
    const existingMember = db.prepare(
      'SELECT id FROM group_members WHERE group_id = ? AND user_id = ?'
    ).get(group.id, userId);

    if (existingMember) {
      return NextResponse.json(
        { error: 'Already a member of this group' },
        { status: 400 }
      );
    }

    // Add user as member
    const memberId = nanoid();
    const now = Date.now();

    db.prepare(
      'INSERT INTO group_members (id, group_id, user_id, joined_at) VALUES (?, ?, ?, ?)'
    ).run(memberId, group.id, userId, now);

    return NextResponse.json(
      { message: 'Joined group successfully', groupId: group.id },
      { status: 200 }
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
