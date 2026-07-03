import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { userQueries, generateId, now } from '@/lib/db-utils';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  }
  const { email, password, name } = parsed.data;
  const existing = userQueries.findByEmail.get(email);
  if (existing) {
    return NextResponse.json({ error: 'Exists' }, { status: 409 });
  }
  const hash = await bcrypt.hash(password, 12);
  const id = generateId();
  userQueries.create.run(id, email, hash, name, now());
  return NextResponse.json({ id, email, name }, { status: 201 });
}
