import { Router } from 'express';
import { getCurrentUser, login, logout } from '../controllers/authController';
import { requireLogin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginRules } from '../validators/authValidators';

const authRouter = Router();

authRouter.post('/login', loginRules, validate, login);
authRouter.post('/logout', logout);
authRouter.get('/me', requireLogin, getCurrentUser);

export default authRouter;
