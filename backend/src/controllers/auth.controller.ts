import { NextFunction, Request, Response } from "express";
import {
  clearTokenCookies,
  createUser,
  saveTokensInCookies,
  validateInput,
  validateInputForLogin,
  findByEmail,
  updateSecurityTokens,
  saveUser,
  resetRefreshToken,
  validatePassword,
  clearSecurityState,
  validateEmail,
  sendResetPasswordEmail,
  processUserProviderDetail,
  sanitizeRedirectPath,
} from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppResponse from "../utils/AppResponse.js";
import AppError from "../utils/AppError.js";
import { generateAccessToken, generateRefreshToken, IJWTTokenPayload, generateResetToken, hashResetToken, decodeJWTToken } from "../utils/jwtToken.js";
import { getCookiesOptions, LOGIN_ATTEMPTS_LIMIT, PENDING_AUTH_TOKEN, REFRESH_TOKEN, RESET_PASSWORD_TOKEN_VALIDITY, UserRoles } from "../constants/user.constants.js";
import { findByEmailWithPassword, findByRefreshToken, findByResetToken } from "../repositories/user.repository.js";
import passport, {Profile} from "passport";
import {GOOGLE_REDIRECT_URL} from '../constants/app.constants.js';
import { IUser } from "../models/users.model.js";
import { generateJWTToken } from '../utils/jwtToken.js';

export const signUpController = asyncHandler(async (req: Request, res: Response) => {
  const { firstName, lastName, email, password, role } = req.body;
  const validationErrorMsg = validateInput({ firstName, lastName, email, password, role });

  if (validationErrorMsg) throw new AppError(validationErrorMsg, 400);

  const isExistingUser = await findByEmail(email);
  if (isExistingUser) throw new AppError("User with this email already exists", 409);

  const newUser = createUser({ firstName, lastName, email, password, role });
  const jwtTokenPayload: IJWTTokenPayload = { id: String(newUser._id), role: newUser.role };

  const accessToken = generateAccessToken(jwtTokenPayload);
  const refreshToken = generateRefreshToken();

  updateSecurityTokens(newUser, refreshToken);
  await saveUser(newUser);

  saveTokensInCookies(res, accessToken, refreshToken);

  res.status(201).json(new AppResponse("User registered successfully", {
    user: {
      id: newUser._id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      role: newUser.role,
    },
  }));
});

export const logOutController = asyncHandler(async (req: Request, res: Response) => {
  const email = req?.user?.email;
  if (email) await resetRefreshToken(email!);

  clearTokenCookies(res);
  res.status(200).json(new AppResponse("User logged out successfully"));
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const validationErrorMsg = validateInputForLogin({ email, password });

  if (validationErrorMsg) throw new AppError(validationErrorMsg, 400);

  const user = await findByEmailWithPassword(email);
  if (!user) throw new AppError("Invalid email or password", 401);

  if (user.isLocked()) throw new AppError("Account is locked due to multiple failed login attempts. Please try again later.", 403);

  if (!user.password) {
    const { providers } = user;
    if (providers.length === 0) throw new AppError('Something went wrong, please try again later', 400);
    const p = [...providers].sort((a, b) => {
      if (a.lastUsed > b.lastUsed) return -1;
      else if(a.lastUsed < b.lastUsed) return 1;
      return 0;
    });
    const errorMessage = `This account uses ${p[0].provider} sign-in. Please try login with ${p[0].provider}`
    throw new AppError(errorMessage, 400);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    user.loginAttempts += 1;
    let isLoginAttemptsExceeded = false;
    if (user.loginAttempts >= LOGIN_ATTEMPTS_LIMIT) {
      const { backOffFactor } = user;
      user.lockUntil = new Date(Date.now() + 15 * backOffFactor * 60 * 1000);
      user.backOffFactor += 1;
      isLoginAttemptsExceeded = true;
    }
    await user.save();
    throw new AppError(
      isLoginAttemptsExceeded
        ? "Account is locked due to multiple failed login attempts. Please try again later."
        : "Invalid email or password",
      isLoginAttemptsExceeded ? 403 : 401,
    );
  }

  const jwtTokenPayload: IJWTTokenPayload = { id: String(user._id), role: user.role };

  const accessToken = generateAccessToken(jwtTokenPayload);
  const refreshToken = generateRefreshToken();

  updateSecurityTokens(user, refreshToken);
  await saveUser(user);

  saveTokensInCookies(res, accessToken, refreshToken);

  res.status(200).json(new AppResponse("User logged in successfully", {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  }));
});

export const rotateTokenController = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies[REFRESH_TOKEN];
  if (!refreshToken) throw new AppError("Refresh token is missing", 403);

  const user = await findByRefreshToken(refreshToken);
  if (!user) throw new AppError("Invalid refresh token", 403);

  if (user.refreshTokenExpires && user.refreshTokenExpires < new Date()) {
    throw new AppError("Refresh token expired, please log in again", 403);
  }

  const jwtTokenPayload: IJWTTokenPayload = { id: String(user._id), role: user.role };

  const newAccessToken = generateAccessToken(jwtTokenPayload);
  const newRefreshToken = generateRefreshToken();

  updateSecurityTokens(user, newRefreshToken);
  await saveUser(user);

  saveTokensInCookies(res, newAccessToken, newRefreshToken);

  res.status(200).json(new AppResponse("Tokens rotated successfully", {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  }));
});

export const meController = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) throw new AppError("User not found", 404);

  res.status(200).json(new AppResponse("User details fetched successfully", {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  }));
});

export const changePasswordController = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) throw new AppError("User not found", 404);
  
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError("Current password and new password are required", 400);

  const userFromDb = await findByEmailWithPassword(user.email);
  if (!userFromDb) throw new AppError("User not found", 404);

  const isCurrentPasswordValid = await userFromDb.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) throw new AppError("Current password is incorrect", 401);

  const isNewPasswordValid = validatePassword(newPassword);
  if (!isNewPasswordValid) throw new AppError("New password must be at least 6 characters long", 400);

  if (currentPassword === newPassword) throw new AppError("New password must be different from current password", 400);

  userFromDb.password = newPassword;
  const jwtTokenPayload: IJWTTokenPayload = { id: String(userFromDb._id), role: userFromDb.role };
  const newAccessToken = generateAccessToken(jwtTokenPayload);
  const newRefreshToken = generateRefreshToken();

  updateSecurityTokens(userFromDb, newRefreshToken);
  await saveUser(userFromDb);

  saveTokensInCookies(res, newAccessToken, newRefreshToken);

  res.status(200).json(new AppResponse("Password changed successfully"));
});

export const forgotPasswordController = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) throw new AppError("Email is required", 400);
  if (!validateEmail(email)) throw new AppError("Invalid email format", 400);

  const user = await findByEmail(email);
  if (!user) return res.status(200).json(new AppResponse("If that email exists, a reset link has been sent"));

  const rawToken = generateResetToken();
  const hashedToken = hashResetToken(rawToken);

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + RESET_PASSWORD_TOKEN_VALIDITY);

  await saveUser(user);

  // Generate a reset token and send email logic here
  res.status(200).json(new AppResponse("If that email exists, a reset link has been sent"));
  await sendResetPasswordEmail(user.email, rawToken);
});

export const resetPasswordController = asyncHandler(async (req: Request, res: Response) => {
  const { newPassword, token: rawToken } = req.body;
  if (!rawToken || !newPassword) throw new AppError("Token and new password are required", 400);

  const hashedToken = hashResetToken(rawToken);

  const user = await findByResetToken(hashedToken);
  if (!user) throw new AppError("Invalid or expired token", 400);

  const isNewPasswordValid = validatePassword(newPassword);
  if (!isNewPasswordValid) throw new AppError("New password must be at least 6 characters long", 400);

  const isSameAsOldPassword = await user.comparePassword(newPassword);
  if (isSameAsOldPassword) throw new AppError("New password must be different from the old password", 400);

  clearSecurityState(user);
  user.password = newPassword;
  await saveUser(user);

  clearTokenCookies(res);
  res.status(200).json(new AppResponse("Password reset successfully"));
});

export const googleAuthRedirectionController = (req: Request, res: Response, next: NextFunction) => {
  // carry the frontend's `redirect` across the Google round-trip — `state` is echoed back untouched on callback
  const state = sanitizeRedirectPath(req.query.redirect);

  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    accessType: 'offline',
    session: false,
    state,
  })(req, res, next);
}

export const googleAuthCallbackController = asyncHandler(async (req: Request, res: Response) => {
  const profile: Profile = req.user as unknown as Profile;
  const email = profile.emails?.[0]?.value;
  if (!email) throw new AppError('Did not receive email id, please login again.', 400);

  const existingUser = await findByEmail(email);

  if (!existingUser) {
    const pendingProfile: Profile = {
      id: profile.id,
      provider: profile.provider,
      displayName: profile.displayName,
      name: profile.name,
      emails: profile.emails,
      photos: profile.photos,
    };
    const token = generateJWTToken(pendingProfile);
    res.cookie(PENDING_AUTH_TOKEN, token, getCookiesOptions(5*60));
    res.redirect(`${process.env.FRONTEND_URL}/login?completeAuth=${email}`);
    return;
  }

  const user = existingUser
    ? (processUserProviderDetail(profile, existingUser) as IUser)
    : createUser(processUserProviderDetail(profile));

  const jwtTokenPayload: IJWTTokenPayload = { id: String(user._id), role: user.role };
  const accessToken = generateAccessToken(jwtTokenPayload);
  const refreshToken = generateRefreshToken();

  updateSecurityTokens(user, refreshToken);
  await saveUser(user);
  
  saveTokensInCookies(res, accessToken, refreshToken);
  res.redirect(`${process.env.FRONTEND_URL}${sanitizeRedirectPath(req.query.state)}`);
});

export const getProvidersController = asyncHandler(async (req: Request, res: Response) => {
  const data = [
    {
      google: {
        redirectUrl: GOOGLE_REDIRECT_URL,
      }
    }
  ]
  res.status(200).json(new AppResponse('Success', data));
})

// admin is intentionally excluded — elevated roles must not be self-assignable at signup
const SELF_ASSIGNABLE_ROLES: string[] = [UserRoles.MANAGER, UserRoles.MEMBER];

export const completeAuthController = asyncHandler(async (req: Request, res: Response) => {
  const {role} = req.body;
  if (!SELF_ASSIGNABLE_ROLES.includes(role)) throw new AppError('Please select a valid role', 400);

  const token = req.cookies[PENDING_AUTH_TOKEN];
  if (!token) throw new AppError('Session expired, sign in again.', 401);

  let userData: Profile;
  try {
    userData = decodeJWTToken(token) as Profile;
  } catch {
    throw new AppError('Session expired, sign in again.', 401);
  }

  const user = createUser(processUserProviderDetail(userData, {role}));
  res.clearCookie(PENDING_AUTH_TOKEN, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });

  const jwtTokenPayload: IJWTTokenPayload = { id: String(user._id), role: user.role };
  const accessToken = generateAccessToken(jwtTokenPayload);
  const refreshToken = generateRefreshToken();

  updateSecurityTokens(user, refreshToken);
  await saveUser(user);

  saveTokensInCookies(res, accessToken, refreshToken);

  res.status(201).json(new AppResponse("User registered successfully", {
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  }));
})