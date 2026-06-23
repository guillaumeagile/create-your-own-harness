import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(100),
});

// Group schemas
export const createGroupSchema = z.object({
  name: z.string().min(2).max(100),
  destination: z.string().optional(),
  trek_date: z.string().optional(),
  max_weight: z.number().min(1000).max(50000).default(15000),
});

export const updateGroupSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  destination: z.string().optional(),
  trek_date: z.string().optional(),
  max_weight: z.number().min(1000).max(50000).optional(),
});

export const joinGroupSchema = z.object({
  inviteCode: z.string().length(6).toUpperCase(),
});

// Item schemas (for Phase 4)
export const createItemSchema = z.object({
  name: z.string().min(1).max(200),
  quantity: z.number().min(1).max(100).default(1),
  weight: z.number().min(1).max(50000),
  category: z.enum(['clothing', 'food', 'gear', 'first_aid', 'other']),
  assigned_to: z.string().optional(),
});

export const updateItemSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  quantity: z.number().min(1).max(100).optional(),
  weight: z.number().min(1).max(50000).optional(),
  category: z.enum(['clothing', 'food', 'gear', 'first_aid', 'other']).optional(),
  assigned_to: z.string().optional(),
  is_packed: z.boolean().optional(),
});
