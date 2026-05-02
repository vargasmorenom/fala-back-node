import { Router } from 'express';
import { authController } from '../../controllers/auth';
import { validaToken } from '../../middlewares/validaToken';
import { validate } from '../../middlewares/validate';
import { registerSchema, loginSchema } from '../../schemas/auth.schemas';

const router = Router();

router.post('/register', validate(registerSchema), authController.register.bind(authController));
router.post('/login', validate(loginSchema), authController.login.bind(authController));
router.post('/refresh-token', authController.refreshToken.bind(authController));
router.get('/me', validaToken, authController.me.bind(authController));
router.post('/logout', validaToken, authController.logout.bind(authController));

export default router;
