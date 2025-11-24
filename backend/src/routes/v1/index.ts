import { Router } from 'express';
import authRoutes from './auth.routes';
import companiesRoutes from './companies.routes';
import compsRoutes from './comps.routes';
import valuationRoutes from './valuation.routes';
import transactionsRoutes from './transactions.routes';
import dealsRoutes from './deals.routes';
import pitchRoutes from './pitch.routes';
import exportRoutes from './export.routes';
import aiRoutes from './ai.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/companies', companiesRoutes);
router.use('/comps', compsRoutes);
router.use('/valuation', valuationRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/deals', dealsRoutes);
router.use('/pitch', pitchRoutes);
router.use('/export', exportRoutes);
router.use('/ai', aiRoutes);

export default router;
