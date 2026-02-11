import { Request, Response, NextFunction } from "express";
import { LeaveService } from "../services/leave.service";

export class LeaveController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      let filters = { ...req.query };
      const { RoleModel } = require("../models/role.model");
      const { EmployeeModel } = require("../models/employee.model");

      // Check permissions
      const userRole = await RoleModel.findById(req.user.roleId);
      const hasViewAllPermission = userRole?.permissions.includes("leave:view_all") ||
        userRole?.permissions.includes("*") ||
        req.user.isSuperAdmin;

      if (!hasViewAllPermission) {
        // If not admin/manager, restrict to own records
        const employee = await EmployeeModel.findOne({ userId: req.user.id });
        if (!employee) {
          return res.json({ status: "success", data: { requests: [] } });
        }
        filters.employeeId = employee._id;
      }

      const requests = await LeaveService.getLeaveRequests(filters, req.user.companyId);
      res.json({ status: "success", data: { requests } });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const request = await LeaveService.createLeaveRequest(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { request } });
    } catch (err) {
      next(err);
    }
  }

  static async updateStatus(req: any, res: Response, next: NextFunction) {
    try {
      const { status, managerComment } = req.body;
      const request = await LeaveService.updateLeaveStatus(req.params.id, req.user.companyId, status, managerComment);
      res.json({ status: "success", data: { request } });
    } catch (err) {
      next(err);
    }
  }

  static async getBalance(req: any, res: Response, next: NextFunction) {
    try {
      const { employeeId } = req.params;
      const year = parseInt(req.query.year as string) || new Date().getFullYear();
      const balance = await LeaveService.getLeaveBalance(employeeId, req.user.companyId, year);
      res.json({ status: "success", data: { balance } });
    } catch (err) {
      next(err);
    }
  }
}
