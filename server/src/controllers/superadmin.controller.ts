import { Request, Response } from "express";
import { CompanyModel } from "../models/company.model";
import { UserModel } from "../models/user.model";
import { EmployeeModel } from "../models/employee.model";

export class SuperadminController {
  static async getDashboardStats(req: Request, res: Response) {
    try {
      const companyCount = await CompanyModel.countDocuments();
      const userCount = await UserModel.countDocuments();
      const employeeCount = await EmployeeModel.countDocuments();
      
      const activeSubscriptions = await CompanyModel.countDocuments({ 
        subscriptionStatus: { $in: ["active", "trialing"] } 
      });

      res.json({
        totalCompanies: companyCount,
        totalUsers: userCount,
        totalEmployees: employeeCount,
        activeSubscriptions,
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async listCompanies(req: Request, res: Response) {
    try {
      const companies = await CompanyModel.find().sort({ createdAt: -1 });
      res.json(companies);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async updateCompanySubscription(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { subscriptionStatus, planId } = req.body;

      const company = await CompanyModel.findByIdAndUpdate(
        id,
        { subscriptionStatus, planId },
        { new: true }
      );

      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      res.json(company);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }

  static async listUsers(req: Request, res: Response) {
    try {
      const users = await UserModel.find()
        .populate("companyId", "name")
        .sort({ createdAt: -1 });
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
}
