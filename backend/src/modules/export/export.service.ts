import { ExcelExportInput, PdfExportInput } from './export.schema';

export async function generateExcel(input: ExcelExportInput): Promise<{ file_url: string }> {
  return { file_url: `/exports/excel/${input.export_id}.xlsx` };
}

export async function generatePdf(input: PdfExportInput): Promise<{ file_url: string }> {
  return { file_url: `/exports/pdf/${input.export_id}.pdf` };
}
