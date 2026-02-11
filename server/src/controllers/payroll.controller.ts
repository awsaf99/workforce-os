import { Request, Response, NextFunction } from "express";
import { PayrollService } from "../services/payroll.service";

export class PayrollController {
  static async getSummary(req: any, res: Response, next: NextFunction) {
    try {
      const { month, year } = req.query;
      const payslips = await PayrollService.getAllPayslips(
        req.user.companyId, 
        parseInt(month as string), 
        parseInt(year as string)
      );
      res.json({ status: "success", data: { payslips } });
    } catch (err) {
      next(err);
    }
  }

  static async generate(req: any, res: Response, next: NextFunction) {
    try {
      const { employeeId, month, year } = req.body;
      const payslip = await PayrollService.generatePayslip(employeeId, req.user.companyId, month, year);
      res.status(201).json({ status: "success", data: { payslip } });
    } catch (err) {
      next(err);
    }
  }

  static async getEmployeePayslips(req: any, res: Response, next: NextFunction) {
    try {
      const employeeId = req.params.employeeId || req.user.employeeId; // Fallback to logged in employee
      const payslips = await PayrollService.getPayslips(employeeId, req.user.companyId);
      res.json({ status: "success", data: { payslips } });
    } catch (err) {
      next(err);
    }
  }

  static async updateSalary(req: any, res: Response, next: NextFunction) {
    try {
      const structure = await PayrollService.updateSalaryStructure(req.params.employeeId, req.user.companyId, req.body);
      res.json({ status: "success", data: { structure } });
    } catch (err) {
      next(err);
    }
  }
}
