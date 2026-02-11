import { Request, Response, NextFunction } from "express";
import { TaskService } from "../services/task.service";

export class TaskController {
  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.createTask(req.body, req.user.companyId, req.user.id);
      res.status(201).json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const tasks = await TaskService.getTasks(req.params.projectId, req.user.companyId);
      res.json({ status: "success", data: { tasks } });
    } catch (err) {
      next(err);
    }
  }

  static async getOne(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.getTaskById(req.params.id, req.user.companyId);
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.updateTask(req.params.id, req.body, req.user.companyId, req.user.id);
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await TaskService.deleteTask(req.params.id, req.user.companyId);
      res.json({ status: "success", message: "Task deleted" });
    } catch (err) {
      next(err);
    }
  }

  static async addComment(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.addComment(
        req.params.id,
        req.user.id,
        req.body.text,
        req.user.companyId
      );
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async updateStatus(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.updateStatus(
        req.params.id,
        req.body.status,
        req.user.companyId,
        req.user.id
      );
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async addSubtask(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.addSubtask(
        req.params.id,
        req.body.title,
        req.user.companyId,
        req.user.id
      );
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async toggleSubtask(req: any, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.toggleSubtask(
        req.params.id,
        req.params.subtaskId,
        req.user.companyId,
        req.user.id
      );
      res.json({ status: "success", data: { task } });
    } catch (err) {
      next(err);
    }
  }

  static async getMyTasks(req: any, res: Response, next: NextFunction) {
    try {
      const tasks = await TaskService.getTasksByUser(req.user.id, req.user.companyId);
      res.json({ status: "success", data: { tasks } });
    } catch (err) {
      next(err);
    }
  }
}
