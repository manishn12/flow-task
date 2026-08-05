import type {Response} from "express";
import { ACCESS_TOKEN, ACCESS_TOKEN_VALIDITY, getCookiesOptions, REFRESH_TOKEN, REFRESH_TOKEN_VALIDITY, UserRoles } from "../constants/user.constants.js";
import User, { IUser } from "../models/users.model.js";
import { findByEmailDB, findById } from "../repositories/user.repository.js";
import AppError from "../utils/AppError.js";
import ResendService from "./ResendService.js";
import { Profile } from "passport";

export const validatePassword = (password: string) => {
  return password.length >= 6;
}

export const validateEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const validateInputForLogin = (body: Record<string, string>): string | null => {
  const { email, password } = body;
  if (!email || !password) {
    return 'Email and password are required';
  }

  if (!validateEmail(email)) {
    return 'Invalid email format';
  }

  if (!validatePassword(password)) {
    return 'Password must be at least 6 characters long';
  }

  return null;
}

export const validateInput = (body: Record<string, string>): string | null => {
  const { firstName, lastName, email, password, role } = body;
  if (!firstName || !lastName || !email || !password || !role) {
    return 'All fields are required';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email format';
  }

  if (password.length < 6) {
    return 'Password must be at least 6 characters long';
  }

  if (firstName.length < 2 || lastName.length < 2) {
    return 'First name and last name must be at least 2 characters long';
  }
  
  if (!Object.values(UserRoles).includes(role as UserRoles)) {
    return 'Invalid role';
  }

  if (body.role === 'admin') return 'Not allowed to create admin user';

  return null;
}

export const createUser = (userData: Partial<IUser>) => {
  const newUser = new User(userData);
  return newUser;
}

export const saveUser = async (user: IUser) => {
  return await user.save();
}

export const findByEmail = async (email: string): Promise<IUser | null> => {
  return await findByEmailDB(email);
}

export const updateSecurityTokens = (user: IUser, refreshToken: string): IUser => {
  user.refreshToken = refreshToken;
  user.lockUntil = null;
  user.refreshTokenExpires = new Date(Date.now() + REFRESH_TOKEN_VALIDITY * 1000); // Set refresh token expiry to 7 days from now
  user.loginAttempts = 0;

  // invalidate any pending password reset when a new session starts
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.backOffFactor = 1;
  return user;
}

export const saveTokensInCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie(ACCESS_TOKEN, accessToken, getCookiesOptions(ACCESS_TOKEN_VALIDITY));
  res.cookie(REFRESH_TOKEN, refreshToken, getCookiesOptions(REFRESH_TOKEN_VALIDITY));
}

export const clearTokenCookies = (res: Response) => {
  res.clearCookie(ACCESS_TOKEN, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
  res.clearCookie(REFRESH_TOKEN, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
}

export const resetRefreshToken = async (email: string) => {
  const user = await findByEmail(email);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  user.refreshToken = null;
  user.refreshTokenExpires = null;
  await saveUser(user);
}

export const findByIdWithFields = async (id: string): Promise<IUser | null> => {
  const userFields: (keyof IUser)[] = ['firstName', 'lastName', 'email', 'role', 'profileImageUrl'];
  return await findById(id, userFields);
}

export const clearSecurityState = (user: IUser): IUser => {
  user.refreshToken = null;
  user.refreshTokenExpires = null;
  user.loginAttempts = 0;
  user.lockUntil = null;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.backOffFactor = 1;
  return user;
}

export const sendResetPasswordEmail = (email: string, token: string) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const subject = "Password Reset Request";

  // update this template using claude
  const html = `
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>If you did not request this, please ignore this email.</p>
  `;

  // need to change it to email when we have user email in the request. For now, using my email for testing.
  // return ResendService.sendEmail('manishnigam.dev@gmail.com', subject, html);
}

/**
 * `state` survives a round-trip through Google, so treat it as untrusted input.
 * Only same-site absolute paths are allowed — anything else falls back to '/'
 * to prevent an open redirect (e.g. `//evil.com` or `https://evil.com`).
 */
export const sanitizeRedirectPath = (value: unknown): string => {
  if (typeof value !== 'string' || !value) return '/';
  if (!value.startsWith('/')) return '/';
  if (value.startsWith('//') || value.startsWith('/\\')) return '/';
  return value;
}

export const processUserProviderDetail = (userInfo: Profile, user: Partial<IUser> = {}): Partial<IUser> => {
  user.firstName = user.firstName || userInfo.name?.givenName!;
  user.lastName = user.lastName || userInfo.name?.familyName!;
  user.email = userInfo.emails?.[0].value!;
  user.profileImageUrl = user.profileImageUrl || userInfo.photos?.[0].value;

  const providers = user.providers ?? [];
  const alreadyLinked = providers.some(
    (p) => p.provider === userInfo.provider && p.providerProfileId === userInfo.id,
  );
  user.providers = alreadyLinked
    ? providers.map(p => (p.provider === userInfo.provider && p.providerProfileId === userInfo.id) ? {...p, lastUsed: new Date()} : p)
    : [...providers, { provider: userInfo.provider, providerProfileId: userInfo.id, lastUsed: new Date() }];

  return user;
}