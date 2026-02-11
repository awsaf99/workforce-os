import { Request, Response, NextFunction } from "express";
import { RoleService } from "../services/role.service";

export class RoleController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const roles = await RoleService.getRolesByCompany(req.user.companyId);
      res.json({ status: "success", data: { roles } });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const role = await RoleService.createRole({ ...req.body, companyId: req.user.companyId });
      res.status(201).json({ status: "success", data: { role } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const role = await RoleService.updateRole(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: { role } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await RoleService.deleteRole(req.params.id, req.user.companyId);
      res.json({ status: "success", message: "Role deleted" });
    } catch (err) {
      next(err);
    }
  }
}
