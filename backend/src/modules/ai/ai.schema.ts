import { z } from 'zod';

export const strategicAnalysisSchema = z.object({
  prompt: z.string().min(1),
  context: z.record(z.any()).optional(),
});

export type StrategicAnalysisInput = z.infer<typeof strategicAnalysisSchema>;
