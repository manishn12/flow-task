import crypto from "crypto";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_VALIDITY } from "../constants/user.constants.js";

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
}

export const generateAccesstoken = (data: {id: String, role: String}) => {
  const token = jwt.sign(data, process.env.JWT_SECRET_KEY as string, { expiresIn: ACCESS_TOKEN_VALIDITY });
  return token;
}