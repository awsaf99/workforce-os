import { Request, Response, NextFunction } from "express";
import { EmployeeService } from "../services/employee.service";
import { UploadService } from "../services/upload.service";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

export class EmployeeController {
  static async getAll(req: any, res: Response, next: NextFunction) {
    try {
      const employees = await EmployeeService.getAllEmployees(req.user.companyId);
      res.json({ status: "success", data: { employees } });
    } catch (err) {
      next(err);
    }
  }

  static async getOne(req: any, res: Response, next: NextFunction) {
    try {
      const employee = await EmployeeService.getEmployeeById(req.params.id, req.user.companyId);
      res.json({ status: "success", data: { employee } });
    } catch (err) {
      next(err);
    }
  }

  static async create(req: any, res: Response, next: NextFunction) {
    try {
      const employee = await EmployeeService.createEmployee({ ...req.body, companyId: req.user.companyId });
      res.status(201).json({ status: "success", data: { employee } });
    } catch (err) {
      next(err);
    }
  }

  static async update(req: any, res: Response, next: NextFunction) {
    try {
      const employee = await EmployeeService.updateEmployee(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: { employee } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await EmployeeService.deleteEmployee(req.params.id, req.user.companyId);
      res.status(204).json({ status: "success", data: null });
    } catch (err) {
      next(err);
    }
  }

  static uploadMiddleware = upload.single("profilePicture");

  static async uploadProfilePicture(req: any, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({ status: "error", message: "No file uploaded" });
      }

      const url = await UploadService.uploadImage(req.file.buffer, "workforce-pro/profiles");
      const employee = await EmployeeService.updateEmployee(req.params.id, req.user.companyId, {
        profilePicture: url,
      });

      res.json({ status: "success", data: { employee, url } });
    } catch (err) {
      next(err);
    }
  }
}
