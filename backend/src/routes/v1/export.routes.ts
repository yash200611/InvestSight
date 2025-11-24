import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { excelExportSchema, pdfExportSchema } from '../../modules/export/export.schema';
import * as ExportController from '../../modules/export/export.controller';

const router = Router();

router.post('/excel', validateBody(excelExportSchema), ExportController.excel);
router.post('/pdf', validateBody(pdfExportSchema), ExportController.pdf);

export default router;
