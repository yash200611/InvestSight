import { Router } from 'express';
import * as CompanyController from '../../modules/companies/company.controller';

const router = Router();

router.get('/search', CompanyController.search);
router.get('/:ticker', CompanyController.getByTicker);

export default router;
