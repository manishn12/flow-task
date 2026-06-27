import User, { IUser } from "../models/users.model.js";

export const findByEmailDB = async (email: string): Promise<IUser | null> => {
  return await User.findOne({ email });
}

export const findById = async <T>(id: string, fields: T[] = []): Promise<IUser | null> => {
  return await User.findById(id).select(fields.join(' ')).lean();
}