import { Router } from 'express';
import { validateBody } from '../../middleware/validation';
import { transactionSearchSchema } from '../../modules/transactions/transactions.schema';
import * as TransactionsController from '../../modules/transactions/transactions.controller';

const router = Router();

router.post('/search', validateBody(transactionSearchSchema), TransactionsController.search);

export default router;
