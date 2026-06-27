import { z } from 'zod';

export const ITEM_CATEGORIES = ['clothing', 'food', 'gear', 'first-aid', 'other'] as const;
export type ItemCategory = typeof ITEM_CATEGORIES[number];

export const addItemSchema = z.object({
  name: z.string().trim().min(1).max(200),
  quantity: z.number().int().positive().max(100),
  weight: z.number().positive().max(50),
  category: z.enum(ITEM_CATEGORIES),
  assignedTo: z.string().optional(),
});

export type AddItemInput = z.infer<typeof addItemSchema>;
