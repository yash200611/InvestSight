import { z } from 'zod';

export const excelExportSchema = z.object({
  export_id: z.string().min(1),
});

export const pdfExportSchema = z.object({
  export_id: z.string().min(1),
});

export type ExcelExportInput = z.infer<typeof excelExportSchema>;
export type PdfExportInput = z.infer<typeof pdfExportSchema>;
