import { z } from 'zod';

export const impliedValuationSchema = z.object({
  financials: z.object({
    revenue: z.number().nonnegative().optional(),
    ebitda: z.number().nonnegative().optional(),
  }),
  multiples: z.object({
    ev_ebitda: z.number().positive().optional(),
    ev_revenue: z.number().positive().optional(),
  }),
});

export type ImpliedValuationInput = z.infer<typeof impliedValuationSchema>;
