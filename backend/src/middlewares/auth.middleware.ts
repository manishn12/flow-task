import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { IJWTTokenPayload } from "../utils/jwtToken.js";
import { findByIdWithFields } from "../services/auth.service.js";
import AppError from "../utils/AppError.js";
import { ACCESS_TOKEN } from "../constants/user.constants.js";

export const isAuthenticated = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const accessToken = req.cookies[ACCESS_TOKEN] || req.headers['authorization']?.split(' ')[1];
  if (!accessToken) throw new AppError("Unauthorized", 401);

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET_KEY as string) as IJWTTokenPayload;
    req.user = await findByIdWithFields(decoded.id);
    next();
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      throw new AppError("Access token expired. Please log in again.", 401);
    }
    if (error instanceof Error && error.name === 'JsonWebTokenError') {
      throw new AppError("Invalid access token. Please log in again.", 401);
    }
    throw error;
  }
});
