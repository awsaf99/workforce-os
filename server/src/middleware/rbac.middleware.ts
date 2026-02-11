import { Response, NextFunction } from "express";
import { AppError } from "./error.middleware";
import { RoleModel } from "../models/role.model";

export const checkPermission = (permission: string) => {
  return async (req: any, res: Response, next: NextFunction) => {
    try {
      if (!req.user.roleId) {
        return next(new AppError("User has no role assigned", 403));
      }

      const role = await RoleModel.findById(req.user.roleId);
      if (!role) {
        return next(new AppError("Role not found", 403));
      }

      if (role.permissions.includes("*") || role.permissions.includes(permission)) {
        return next();
      }

      return next(new AppError("You do not have permission to perform this action", 403));
    } catch (err) {
      next(err);
    }
  };
};
