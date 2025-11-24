import { z } from 'zod';

export const generatePitchSchema = z.object({
  ticker: z.string().min(1), // Acquirer
  target_ticker: z.string().optional(), // Target
  deck_type: z.string().min(1),
  advisors: z.array(z.string()).optional(),
  deal_type: z.enum(['M&A', 'IPO', 'General']).optional(),
});

export const exportPitchSchema = z.object({
  pitch_id: z.string().min(1),
});

export type GeneratePitchInput = z.infer<typeof generatePitchSchema>;
export type ExportPitchInput = z.infer<typeof exportPitchSchema>;
