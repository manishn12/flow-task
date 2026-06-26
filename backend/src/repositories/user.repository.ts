import User from "../models/users.model.js";

export const findByEmailDB = async (email: string) => {
  return await User.findOne({ email });
}