import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_VALIDITY } from "../constants/user.constants.js";

export interface IJWTTokenPayload {
  id: string;
  role: string;
}

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

export const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const generateAccessToken = (data: IJWTTokenPayload, expiresIn = ACCESS_TOKEN_VALIDITY) => {
  const token = jwt.sign(data, process.env.JWT_SECRET_KEY as string, { expiresIn });
  return token;
};

export const hashResetToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const generateJWTToken = (data: Record<string, any>, expiresIn = 5*60) => {
  return jwt.sign(data, process.env.JWT_SECRET_KEY as string, {expiresIn});
}

export const decodeJWTToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET_KEY as string);
}