import { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Permission, RolePermissions } from "../constants/permissions.js";
import AppError from "../utils/AppError.js";

export const isAuthorized = (...permissions: Permission[]) => {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    const { user } = req;
    if (!user) throw new AppError("User not found in request", 401);

    const userPermissions = RolePermissions[user.role] || [];
    const hasPermission = permissions.every(permission => userPermissions.includes(permission));

    if (!hasPermission) {
      throw new AppError("Forbidden: You do not have the required permissions to access this resource", 403);
    }
    next();
  });
};