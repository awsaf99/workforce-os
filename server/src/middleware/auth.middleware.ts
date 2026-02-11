import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./error.middleware";

import { UserModel } from "../models/user.model";
import { CompanyModel } from "../models/company.model";
import { RoleModel } from "../models/role.model";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret";

export const protect = async (req: any, res: Response, next: NextFunction) => {
  const token = req.cookies.accessToken;

  if (!token) {
    return next(new AppError("Not authorized to access this route", 401));
  }

  try {
    const decoded: any = jwt.verify(token, ACCESS_TOKEN_SECRET);
    
    // Fetch user from database to ensure roleId and other info is current
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return next(new AppError("User no longer exists", 401));
    }

    req.user = {
      id: user._id,
      username: user.username,
      role: user.role,
      roleId: user.roleId,
      companyId: user.companyId,
      isSuperAdmin: user.isSuperAdmin
    };
    next();
  } catch (err) {
    return next(new AppError("Not authorized to access this route", 401));
  }
};

export const authorize = (...rolesOrPermissions: string[]) => {
  return async (req: any, res: Response, next: NextFunction) => {
    // Super Admin bypass
    if (req.user.isSuperAdmin) {
      return next();
    }

    // Check legacy roles first
    const legacyRoles = ["admin", "hr", "employee"];
    if (rolesOrPermissions.some(rp => legacyRoles.includes(rp) && rp === req.user.role)) {
      return next();
    }

    // Check dynamic permissions
    if (req.user.roleId) {
      const role = await RoleModel.findById(req.user.roleId);
      if (role) {
        const hasPermission = rolesOrPermissions.some(p => role.permissions.includes(p));
        if (hasPermission) {
          return next();
        }
      }
    }

    return next(
      new AppError(
        `User is not authorized to access this route`,
        403
      )
    );
  };
};

export const checkSubscription = async (req: any, res: Response, next: NextFunction) => {
  // Super Admin bypass
  if (req.user.isSuperAdmin) {
    return next();
  }

  if (!req.user.companyId) {
    return next(new AppError("Company information missing", 400));
  }

  const company = await CompanyModel.findById(req.user.companyId);
  if (!company) {
    return next(new AppError("Company not found", 404));
  }

  // Allow 'active' (LTD/Pro) or 'trialing'
  const allowedStatus = ["active", "trialing", "ltd"];
  if (company.subscriptionStatus === "none" && !req.user.isSuperAdmin) {
    return next(new AppError("Subscription required. Please upgrade to a Lifetime Deal to continue.", 402));
  }

  next();
};
