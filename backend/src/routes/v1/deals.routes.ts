import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { createDealSchema, updateDealSchema, addNoteSchema } from '../../modules/deals/deals.schema';
import * as DealsController from '../../modules/deals/deals.controller';

const router = Router();

router.get('/', DealsController.list);
router.post('/', validateBody(createDealSchema), DealsController.create);
router.patch('/:id', validateBody(updateDealSchema), DealsController.update);
router.post('/:id/note', validateBody(addNoteSchema), DealsController.addNote);

export default router;
