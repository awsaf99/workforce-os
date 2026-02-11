import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { UploadService } from "../services/upload.service";

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export class UploadController {
  static uploadMiddleware = upload.single("file");

  static async uploadImage(req: any, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({ status: "error", message: "No file uploaded" });
      }

      const folder = req.body.folder || "workforce-pro";
      const url = await UploadService.uploadImage(req.file.buffer, folder);

      res.json({ status: "success", data: { url } });
    } catch (err) {
      next(err);
    }
  }

  static async uploadFile(req: any, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({ status: "error", message: "No file uploaded" });
      }

      const folder = req.body.folder || "workforce-pro/documents";
      const url = await UploadService.uploadFile(req.file.buffer, folder);

      res.json({ status: "success", data: { url } });
    } catch (err) {
      next(err);
    }
  }
}
