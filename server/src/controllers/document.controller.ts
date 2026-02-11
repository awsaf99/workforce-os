import { Request, Response, NextFunction } from "express";
import { DocumentService } from "../services/document.service";

export class DocumentController {
  static async list(req: any, res: Response, next: NextFunction) {
    try {
      const { employeeId } = req.params;
      const documents = await DocumentService.getDocuments(employeeId, req.user.companyId);
      res.json({ status: "success", data: { documents } });
    } catch (err) {
      next(err);
    }
  }

  static async upload(req: any, res: Response, next: NextFunction) {
    try {
      const document = await DocumentService.uploadDocument(req.body, req.user.companyId);
      res.status(201).json({ status: "success", data: { document } });
    } catch (err) {
      next(err);
    }
  }

  static async delete(req: any, res: Response, next: NextFunction) {
    try {
      await DocumentService.deleteDocument(req.params.id, req.user.companyId);
      res.status(204).json({ status: "success", data: null });
    } catch (err) {
      next(err);
    }
  }
}
