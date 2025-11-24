import { Router } from 'express';
import * as CompsController from '../../modules/comps/comps.controller';
import { validateBody } from '../../middleware/validation';
import { generateCompsSchema, saveCompsSchema } from '../../modules/comps/comps.schema';

const router = Router();

router.post('/generate', validateBody(generateCompsSchema), CompsController.generate);
router.post('/save', validateBody(saveCompsSchema), CompsController.save);

export default router;
