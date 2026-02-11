import { Request, Response, NextFunction } from "express";
import { DepartmentService } from "../services/department.service";

export class DepartmentController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const departments = await DepartmentService.getDepartmentsByCompany(req.user.companyId);
      res.json({ status: "success", data: { departments } });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const department = await DepartmentService.createDepartment({ ...req.body, companyId: req.user.companyId });
      res.status(201).json({ status: "success", data: { department } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const department = await DepartmentService.updateDepartment(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: { department } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await DepartmentService.deleteDepartment(req.params.id, req.user.companyId);
      res.json({ status: "success", message: "Department deleted" });
    } catch (err) {
      next(err);
    }
  }
}
