import { Router } from 'express';
import { signUpController, logOutController, loginController, rotateTokenController, meController, changePasswordController, forgotPasswordController, resetPasswordController, googleAuthRedirectionController, googleAuthCallbackController, getProvidersController, completeAuthController } from '../controllers/auth.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';
import passport from 'passport';

const router = Router();

router.post('/sign-up', signUpController)
.post('/login', loginController)
.post('/logout', isAuthenticated, logOutController)
.post('/rotate-token', rotateTokenController)
.get('/me', isAuthenticated, meController)
.post('/change-password', isAuthenticated, changePasswordController)
.post('/forgot-password', forgotPasswordController)
.post('/reset-password', resetPasswordController)
.get('/providers', getProvidersController)
.get('/google-redirect', googleAuthRedirectionController)
.get('/google/callback', passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/login?error=Something went wrong!`, session: false }), googleAuthCallbackController)
.post('/complete-auth', completeAuthController);


export default router;