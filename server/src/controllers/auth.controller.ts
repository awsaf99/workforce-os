import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/user.model";
import { CompanyModel } from "../models/company.model";
import { RoleModel } from "../models/role.model";
import { AuthService } from "../services/auth.service";
import { AppError } from "../middleware/error.middleware";

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password } = req.body;
      const user = await UserModel.findOne({ username });

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return next(new AppError("Invalid credentials", 401));
      }

      const accessToken = AuthService.generateAccessToken(user);
      const refreshToken = AuthService.generateRefreshToken(user);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 15 * 60 * 1000, // 15 mins
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({
        status: "success",
        data: {
          user: {
            id: user._id,
            username: user.username,
            role: user.role,
            roleId: user.roleId,
            companyId: user.companyId
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password, role, companyName, companySlug } = req.body;

      const existingUser = await UserModel.findOne({ username });
      if (existingUser) {
        return next(new AppError("Username already exists", 400));
      }

      let companyId = null;
      let roleId = null;

      // Handle Company Creation if details provided
      if (companyName && companySlug) {
        const existingCompany = await CompanyModel.findOne({ slug: companySlug });
        if (existingCompany) {
          return next(new AppError("Company slug already taken", 400));
        }

        const company = await CompanyModel.create({
          name: companyName,
          slug: companySlug,
          subscriptionStatus: "none",
          planId: "free"
        });
        companyId = company._id;

        // Create default roles for the company
        const adminRole = await RoleModel.create({
          companyId,
          name: "Administrator",
          permissions: ["attendance:view", "attendance:manage", "leave:request", "leave:view_all", "leave:approve", "employee:view", "employee:create", "employee:update", "employee:delete", "performance:self", "performance:manage", "stats:view", "company:update", "role:manage", "department:manage", "notice:manage", "project:view", "project:create", "project:update", "project:delete", "task:view", "task:create", "task:update", "task:delete"]
        });

        await RoleModel.create({
          companyId,
          name: "HR Manager",
          permissions: ["attendance:view", "leave:view_all", "leave:approve", "employee:view", "employee:create", "employee:update", "stats:view", "notice:manage", "project:view", "project:create", "project:update", "task:view", "task:create", "task:update"]
        });

        await RoleModel.create({
          companyId,
          name: "Employee",
          permissions: ["attendance:view", "leave:request", "performance:self", "project:view", "task:view", "task:update", "employee:view"]
        });

        roleId = adminRole._id;
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await UserModel.create({
        username,
        password: hashedPassword,
        role: companyId ? "admin" : (role || "employee"),
        companyId,
        roleId
      });

      const accessToken = AuthService.generateAccessToken(user);
      const refreshToken = AuthService.generateRefreshToken(user);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(201).json({
        status: "success",
        data: {
          user: {
            id: user._id,
            username: user.username,
            role: user.role,
            roleId: user.roleId,
            companyId: user.companyId
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async logout(req: Request, res: Response) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json({ status: "success", message: "Logged out" });
  }

  static async me(req: any, res: Response) {
    res.json({
      status: "success",
      data: {
        user: req.user,
      },
    });
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.cookies;
      if (!refreshToken) throw new AppError("No refresh token", 401);

      const user = await AuthService.verifyRefreshToken(refreshToken);
      const accessToken = AuthService.generateAccessToken(user);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 15 * 60 * 1000,
      });

      res.json({ status: "success", message: "Token refreshed" });
    } catch (err) {
      next(err);
    }
  }

  static async updateProfile(req: any, res: Response, next: NextFunction) {
    try {
      const { username } = req.body;
      const user = await UserModel.findByIdAndUpdate(req.user.id, { username }, { new: true });
      if (!user) throw new AppError("User not found", 404);

      res.json({ status: "success", data: { user: { id: user._id, username: user.username, role: user.role } } });
    } catch (err) {
      next(err);
    }
  }

  static async updatePassword(req: any, res: Response, next: NextFunction) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await UserModel.findById(req.user.id);
      if (!user) throw new AppError("User not found", 404);

      if (!(await bcrypt.compare(currentPassword, user.password))) {
        return next(new AppError("Current password incorrect", 401));
      }

      user.password = await bcrypt.hash(newPassword, 12);
      await user.save();

      res.json({ status: "success", message: "Password updated successfully" });
    } catch (err) {
      next(err);
    }
  }

  static async getProfile(req: any, res: Response, next: NextFunction) {
    try {
      const { EmployeeModel } = await import("../models/employee.model");
      const employee = await EmployeeModel.findOne({ userId: req.user.id }).populate("departmentId");

      if (!employee) {
        return next(new AppError("Employee profile not found", 404));
      }

      res.json({ status: "success", data: { employee } });
    } catch (err) {
      next(err);
    }
  }
}
