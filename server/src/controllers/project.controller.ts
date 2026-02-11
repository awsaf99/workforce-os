import { Request, Response, NextFunction } from "express";
import { ProjectService } from "../services/project.service";

export class ProjectController {
  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.createProject(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { project } });
    } catch (err) {
      next(err);
    }
  }

  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const filter: any = {};
      if (req.query.departmentId) {
        filter.departmentId = req.query.departmentId;
      }
      const projects = await ProjectService.getProjects(req.user.companyId, filter);
      res.json({ status: "success", data: { projects } });
    } catch (err) {
      next(err);
    }
  }

  static async getOne(req: any, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.getProjectById(req.params.id, req.user.companyId);
      res.json({ status: "success", data: { project } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.updateProject(req.params.id, req.body, req.user.companyId);
      res.json({ status: "success", data: { project } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await ProjectService.deleteProject(req.params.id, req.user.companyId);
      res.json({ status: "success", message: "Project deleted" });
    } catch (err) {
      next(err);
    }
  }

  static async addMember(req: any, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.addTeamMember(
        req.params.id,
        req.body.userId,
        req.user.companyId
      );
      res.json({ status: "success", data: { project } });
    } catch (err) {
      next(err);
    }
  }

  static async removeMember(req: any, res: Response, next: NextFunction) {
    try {
      const project = await ProjectService.removeTeamMember(
        req.params.id,
        req.body.userId,
        req.user.companyId
      );
      res.json({ status: "success", data: { project } });
    } catch (err) {
      next(err);
    }
  }

  static async allocateResource(req: any, res: Response, next: NextFunction) {
    try {
      const allocation = await ProjectService.allocateResource(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { allocation } });
    } catch (err) {
      next(err);
    }
  }

  static async getResourceAllocations(req: any, res: Response, next: NextFunction) {
    try {
      const allocations = await ProjectService.getResourceAllocations(
        req.params.id,
        req.user.companyId
      );
      res.json({ status: "success", data: { allocations } });
    } catch (err) {
      next(err);
    }
  }

  static async getAllResourceAllocations(req: any, res: Response, next: NextFunction) {
    try {
      const allocations = await ProjectService.getAllResourceAllocations(req.user.companyId);
      res.json({ status: "success", data: { allocations } });
    } catch (err) {
      next(err);
    }
  }
}
