import { Router } from 'express';
import * as AuthController from '../../modules/auth/auth.controller';
import { validateBody } from '../../middleware/validation';
import { registerSchema, loginSchema, refreshSchema } from '../../modules/auth/auth.schema';

const router = Router();

router.post('/register', validateBody(registerSchema), AuthController.register);
router.post('/login', validateBody(loginSchema), AuthController.login);
router.post('/refresh', validateBody(refreshSchema), AuthController.refresh);

export default router;
