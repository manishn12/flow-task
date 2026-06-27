import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { IJWTTokenPayload } from "../utils/jwtToken.js";
import {findByEmailForRequest} from "../services/auth.service.js";
import AppResponse from "../utils/AppResponse.js";
import { ACCESS_TOKEN } from "../constants/user.constants.js";

export const isAuthenticated = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const accessToken = req.cookies[ACCESS_TOKEN] || req.headers['authorization']?.split(' ')[1];
  if (!accessToken) {
    return res.status(401).json(new AppResponse("Unauthorized"));
  }
  try {
    const decoded: IJWTTokenPayload = jwt.verify(accessToken, process.env.JWT_SECRET_KEY as string) as IJWTTokenPayload;
    const fetchedUser = await findByEmailForRequest(decoded.id);
    req.user = fetchedUser;
    next();
  }
  catch (error: unknown){
    console.error("Error in isAuthenticated middleware:", error);
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      return res.status(401).json(new AppResponse("Access token expired. Please log in again.", { isTokenExpired: true }));
    }
    if (error instanceof Error && error.name === 'JsonWebTokenError') {
      return res.status(401).json(new AppResponse("Invalid access token. Please log in again."));
    }
    // return res.status(500).json(new AppResponse("Internal server error"));
    next(error);
  }
});