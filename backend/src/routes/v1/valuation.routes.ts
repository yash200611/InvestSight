import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { impliedValuationSchema } from '../../modules/valuation/valuation.schema';
import * as ValuationController from '../../modules/valuation/valuation.controller';

const router = Router();

router.post('/implied', validateBody(impliedValuationSchema), ValuationController.implied);

export default router;
