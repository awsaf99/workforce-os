import { Request, Response, NextFunction } from "express";
import { NotificationService } from "../services/notification.service";

export class NotificationController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const notifications = await NotificationService.getUserNotifications(req.user.id, req.user.companyId);
      res.json({ status: "success", data: { notifications } });
    } catch (err) {
      next(err);
    }
  }

  static async markRead(req: any, res: Response, next: NextFunction) {
    try {
      const notification = await NotificationService.markAsRead(req.params.id, req.user.id);
      res.json({ status: "success", data: { notification } });
    } catch (err) {
      next(err);
    }
  }

  static async markAllRead(req: any, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllAsRead(req.user.id, req.user.companyId);
      res.json({ status: "success", message: "All notifications marked as read" });
    } catch (err) {
      next(err);
    }
  }
}
