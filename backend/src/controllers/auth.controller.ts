import {Request, Response} from "express";
import { clearTokenCookies, createUser, saveTokensInCookies, validateInput } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import AppResponse from "../utils/AppResponse.js";
import { findByEmail, updateSecurityTokens, saveUser, resetRefreshtoken } from "../services/auth.service.js";
import { generateAccesstoken, generateRefreshToken } from "../utils/jwtToken.js";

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

  const accessToken = generateAccesstoken({id: String(newUser._id), role: newUser.role});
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

// export const logOutController = asyncHandler(async (req: Request, res: Response) => {
//   const {email} = req.user as {email: string};
//   await resetRefreshtoken(email);
  
//   clearTokenCookies(res);
//   res.status(200).json(new AppResponse("User logged out successfully"));
// });