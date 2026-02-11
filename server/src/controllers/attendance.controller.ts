import { Request, Response, NextFunction } from "express";
import { AttendanceService } from "../services/attendance.service";

export class AttendanceController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      let filters = { ...req.query };
      const { RoleModel } = require("../models/role.model");
      const { EmployeeModel } = require("../models/employee.model");

      // Check permissions
      const userRole = await RoleModel.findById(req.user.roleId);
      const hasManagePermission = userRole?.permissions.includes("attendance:manage") ||
        userRole?.permissions.includes("*") ||
        req.user.isSuperAdmin;

      if (!hasManagePermission) {
        // If not admin/manager, restrict to own records
        const employee = await EmployeeModel.findOne({ userId: req.user.id });
        if (!employee) {
          return res.json({ status: "success", data: { records: [] } });
        }
        filters.employeeId = employee._id;
      }

      const records = await AttendanceService.getAttendance(filters, req.user.companyId);
      res.json({ status: "success", data: { records } });
    } catch (err) {
      next(err);
    }
  }

  static async checkIn(req: any, res: Response, next: NextFunction) {
    try {
      const record = await AttendanceService.checkIn(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { record } });
    } catch (err) {
      console.error("Check-in error:", err);
      next(err);
    }
  }

  static async checkOut(req: any, res: Response, next: NextFunction) {
    try {
      const record = await AttendanceService.checkOut(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: { record } });
    } catch (err) {
      next(err);
    }
  }
}
