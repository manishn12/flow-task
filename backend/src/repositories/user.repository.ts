import User, { IUser } from "../models/users.model.js";

export const findByEmailDB = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email });
}

export const findById = async <T>(id: string, fields: T[] = []): Promise<IUser | null> => {
  return await User.findById(id).select(fields.join(' ')).lean();
}

export const findByEmailWithPassword = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email }).select('+password');
}

export const findByRefreshToken = async (token: string): Promise<IUser | null> => {
  return await User.findOne({ refreshToken: token });
}

export const findByResetToken = async (token: string): Promise<IUser | null> => {
  return await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } }).select('+password');
}