import { Request, Response, NextFunction } from "express";
import { PerformanceService } from "../services/performance.service";

export class PerformanceController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const reviews = await PerformanceService.getReviews(req.query, req.user.companyId);
      res.json({ status: "success", data: { reviews } });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const review = await PerformanceService.createReview(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { review } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const review = await PerformanceService.updateReview(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: { review } });
    } catch (err) {
      next(err);
    }
  }

  static async getTrends(req: any, res: Response, next: NextFunction) {
    try {
      const trends = await PerformanceService.getPerformanceTrends(req.params.employeeId, req.user.companyId);
      res.json({ status: "success", data: { trends } });
    } catch (err) {
      next(err);
    }
  }
}
