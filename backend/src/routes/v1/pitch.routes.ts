import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { generatePitchSchema, exportPitchSchema } from '../../modules/pitch/pitch.schema';
import * as PitchController from '../../modules/pitch/pitch.controller';

const router = Router();

router.post('/generate', validateBody(generatePitchSchema), PitchController.generate);
router.post('/export', validateBody(exportPitchSchema), PitchController.exportPitch);

export default router;
