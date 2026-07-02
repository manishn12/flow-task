import { Router } from 'express';
import { signUpController, logOutController, loginController, rotateTokenController } from '../controllers/auth.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/sign-up', signUpController)
.post('/login', loginController)
.post('/logout', isAuthenticated, logOutController)
.post('/rotate-token', rotateTokenController);


export default router;