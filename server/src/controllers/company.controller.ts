import { Request, Response, NextFunction } from "express";
import { CompanyService } from "../services/company.service";

export class CompanyController {
  static async get(req: any, res: Response, next: NextFunction) {
    try {
      const company = await CompanyService.getCompanyById(req.user.companyId);
      res.json({ status: "success", data: { company } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const company = await CompanyService.updateCompany(req.user.companyId, req.body);
      res.json({ status: "success", data: { company } });
    } catch (err) {
      next(err);
    }
  }
}
