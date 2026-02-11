import { Request, Response, NextFunction } from "express";
import { PresenceService } from "../services/presence.service";

export class PresenceController {
  static async updateStatus(req: any, res: Response, next: NextFunction) {
    try {
      const { employeeId, status } = req.body;
      const employee = await PresenceService.updateStatus(employeeId, req.user.companyId, status);
      res.json({ status: "success", data: { employee } });
    } catch (err) {
      next(err);
    }
  }

  static async getWorkforceSummary(req: any, res: Response, next: NextFunction) {
    try {
      const summary = await PresenceService.getWorkforceSummary(req.user.companyId);
      res.json({ status: "success", data: summary });
    } catch (err) {
      next(err);
    }
  }
}
