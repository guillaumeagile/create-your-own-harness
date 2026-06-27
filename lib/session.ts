import { auth } from '@/auth';
import type { UserId } from './types';
import type { DomainError } from './types';
import type { Result } from './result';
import { ok, err } from './result';

export async function requireAuthenticatedUser(): Promise<Result<{ id: UserId; email: string; name: string }, DomainError>> {
  const session = await auth();

  if (!session?.user?.id) {
    return err({ kind: 'Unauthorized', message: 'Authentication required' });
  }

  return ok({
    id: session.user.id as UserId,
    email: session.user.email ?? '',
    name: session.user.name ?? '',
  });
}
