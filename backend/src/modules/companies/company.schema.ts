import { z } from 'zod';

export const companySearchQuerySchema = z.object({
  q: z.string().min(1),
});

export const tickerParamSchema = z.object({
  ticker: z.string().min(1),
});

export type CompanySearchQuery = z.infer<typeof companySearchQuerySchema>;
export type TickerParam = z.infer<typeof tickerParamSchema>;
