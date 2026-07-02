import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_VALIDITY } from "../constants/user.constants.js";

export interface IJWTTokenPayload {
  id: string;
  role: string;
}

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
}

export const generateAccessToken = (data: IJWTTokenPayload) => {
  const token = jwt.sign(data, process.env.JWT_SECRET_KEY as string, { expiresIn: ACCESS_TOKEN_VALIDITY });
  return token;
}