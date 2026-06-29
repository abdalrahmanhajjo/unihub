import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { registerRules, loginRules } from '../validators/auth.validator';

const router = Router();

router.post('/register', registerRules, validate, ctrl.register);
router.post('/login', loginRules, validate, ctrl.login);
router.get('/me', protect, ctrl.getMe);

export default router;
