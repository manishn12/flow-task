import { Router } from 'express';
import { signUpController, logOutController, loginController, rotateTokenController, meController, changePasswordController, forgotPasswordController, resetPasswordController } from '../controllers/auth.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/sign-up', signUpController)
.post('/login', loginController)
.post('/logout', isAuthenticated, logOutController)
.post('/rotate-token', rotateTokenController)
.post('/me', isAuthenticated, meController)
.post('/change-password', isAuthenticated, changePasswordController)
.post('/forgot-password', forgotPasswordController)
.post('/reset-password', resetPasswordController);


export default router;