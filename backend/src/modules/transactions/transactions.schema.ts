import { z } from 'zod';

export const transactionSearchSchema = z.object({
  sector: z.string().optional(),
  deal_size_min: z.number().nonnegative().optional(),
  deal_size_max: z.number().nonnegative().optional(),
  region: z.string().optional(),
});

export type TransactionSearchInput = z.infer<typeof transactionSearchSchema>;
