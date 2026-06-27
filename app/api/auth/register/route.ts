import { NextResponse } from 'next/server';
import { registerSchema } from '@/features/auth/schemas';
import { registerUser } from '@/features/auth/use-cases/registerUser';
import { toHttpError } from '@/lib/http';

export async function POST(request: Request) {
  const body: unknown = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const result = await registerUser(parsed.data);

  if (!result.ok) return toHttpError(result.error);

  return NextResponse.json({ id: result.value.id, email: result.value.email, name: result.value.name }, { status: 201 });
}
