import {Request, Response} from "express";
import { clearTokenCookies, createUser, saveTokensInCookies, validateInput } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppResponse from "../utils/AppResponse.js";
import { findByEmail, updateSecurityTokens, saveUser, resetRefreshtoken } from "../services/auth.service.js";
import { generateAccesstoken, generateRefreshToken, IJWTTokenPayload } from "../utils/jwtToken.js";
import { LOGIN_ATTEMPTS_LIMIT } from "../constants/user.constants.js";

export const signUpController = asyncHandler(async (req: Request, res: Response) => {
  const {firstName, lastName, email, password, role} = req.body;
  const validationErrorMsg = validateInput({firstName, lastName, email, password, role});

  if (validationErrorMsg) {
    return res.status(400).json(new AppResponse(validationErrorMsg));
  }

  const isExistingUser = await findByEmail(email);
  if (isExistingUser) {
    return res.status(409).json(new AppResponse("User with this email already exists"));
  }
  
  const newUser = createUser({firstName, lastName, email, password, role});
  const jwtTokenPayload: IJWTTokenPayload = { id: String(newUser._id), role: newUser.role };

  const accessToken = generateAccesstoken(jwtTokenPayload);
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
  const {email} = req.user!;
  await resetRefreshtoken(email);
  
  clearTokenCookies(res);
  res.status(200).json(new AppResponse("User logged out successfully"));
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const {email, password} = req.body;
  const validationErrorMsg = validateInput({email, password});

  if (validationErrorMsg) {
    return res.status(400).json(new AppResponse(validationErrorMsg));
  }

  const user = await findByEmail(email);
  if (!user) return res.status(401).json(new AppResponse("Invalid email or password"));

  if (user.isLocked()) {
    return res.status(403).json(new AppResponse("Account is locked due to multiple failed login attempts. Please try again later."));
  }
  
  const isPasswordValid = await user.comparePassword(password);
  if(!isPasswordValid) {
    user.loginAttempts += 1;
    if (user.loginAttempts >= LOGIN_ATTEMPTS_LIMIT) {
      const { backOffFactor } = user;
      user.lockUntil = new Date(Date.now() + 15 * backOffFactor * 60 * 1000); // Lock in multiple of 15 minutes
      user.backOffFactor += 1;
    }
  }

  user.loginAttempts = 0;
  user.lockUntil = null;
  await user.save();

});