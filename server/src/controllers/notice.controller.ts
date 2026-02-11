import { Request, Response, NextFunction } from "express";
import { NoticeService } from "../services/notice.service";

export class NoticeController {
  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const notice = await NoticeService.createNotice(
        req.body, 
        req.user.companyId, 
        req.user.id
      );
      res.status(201).json({ status: "success", data: { notice } });
    } catch (err) {
      next(err);
    }
  }

  static async list(req: any, res: Response, next: NextFunction) {
    try {
      // If user has permission to manage notices, show all. Otherwise show relevant.
      // For now, let's just show relevant notices for the user.
      const notices = await NoticeService.getNotices(req.user.id, req.user.companyId);
      res.json({ status: "success", data: { notices } });
    } catch (err) {
      next(err);
    }
  }

  static async listAll(req: any, res: Response, next: NextFunction) {
    try {
      const notices = await NoticeService.getAllNotices(req.user.companyId);
      res.json({ status: "success", data: { notices } });
    } catch (err) {
      next(err);
    }
  }
}
