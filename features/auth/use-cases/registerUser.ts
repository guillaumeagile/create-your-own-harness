import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import type { Result } from '@/lib/result';
import { ok, err } from '@/lib/result';
import type { DomainError, UserId } from '@/lib/types';
import type { RegisterInput } from '../schemas';
import type { User } from '../types';
import { userRepository } from '../repositories/userRepository';

export async function registerUser(
  input: RegisterInput
): Promise<Result<User, DomainError>> {
  if (userRepository.emailExists(input.email)) {
    return err({ kind: 'Conflict', message: 'Email already registered' });
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const id = nanoid() as UserId;
  const user = userRepository.create(id, input.email, hashedPassword, input.name);

  return ok(user);
}
