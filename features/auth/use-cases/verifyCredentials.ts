import bcrypt from 'bcryptjs';
import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, UserId } from '@/lib/types';
import type { LoginInput } from '../schemas';
import type { User } from '../types';
import { userRepository } from '../repositories/userRepository';

export async function verifyCredentials(
  input: LoginInput
): Promise<Result<User, DomainError>> {
  const maybeRow = userRepository.findByEmail(input.email);

  if (maybeRow.kind === 'none') {
    return err({ kind: 'Unauthorized', message: 'Invalid email or password' });
  }

  const row = maybeRow.value;
  const valid = await bcrypt.compare(input.password, row.password);

  if (!valid) {
    return err({ kind: 'Unauthorized', message: 'Invalid email or password' });
  }

  return ok({
    id: row.id as UserId,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  });
}
