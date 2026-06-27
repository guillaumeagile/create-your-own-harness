import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  destination: z.string().trim().min(1).max(200),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  maxWeight: z.number().positive().max(1000),
});

export const joinGroupSchema = z.object({
  inviteCode: z.string().trim().toUpperCase().length(6),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;
