import { z } from 'zod';

export const createDealSchema = z.object({
  name: z.string().min(1),
  stage: z.string().min(1),
  company_ticker: z.string().min(1).optional(),
  deal_value: z.number().nonnegative().optional(),
});

export const updateDealSchema = z.object({
  name: z.string().min(1).optional(),
  stage: z.string().min(1).optional(),
  deal_value: z.number().nonnegative().optional(),
});

export const addNoteSchema = z.object({
  content: z.string().min(1),
});

export type CreateDealInput = z.infer<typeof createDealSchema>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
export type AddNoteInput = z.infer<typeof addNoteSchema>;
