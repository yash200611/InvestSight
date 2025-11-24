import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { strategicAnalysisSchema } from '../../modules/ai/ai.schema';
import * as AiController from '../../modules/ai/ai.controller';

const router = Router();

router.post('/strategic-analysis', validateBody(strategicAnalysisSchema), AiController.strategicAnalysis);

export default router;
