import { z } from 'zod';

export const generateCompsSchema = z.object({
  ticker: z.string().min(1),
  custom_peers: z.array(z.string().min(1)).optional(),
});

export type GenerateCompsInput = z.infer<typeof generateCompsSchema>;

export const saveCompsSchema = z.object({
  ticker: z.string().min(1),
  peers: z.array(z.string().min(1)),
  results: z.record(z.any()),
});

export type SaveCompsInput = z.infer<typeof saveCompsSchema>;
