import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../middleware/error.middleware";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { promisify } from "util";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const writeFile = promisify(fs.writeFile);

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class UploadService {
  private static isCloudinaryConfigured(): boolean {
    const configured = !!(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );
    console.log(`Cloudinary configured: ${configured}`);
    return configured;
  }

  /**
   * Upload an image to Cloudinary or Local Storage
   */
  static async uploadImage(fileBuffer: Buffer, folder: string = "workforce-pro"): Promise<string> {
    if (this.isCloudinaryConfigured()) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) reject(new AppError("Image upload failed", 500));
            else resolve(result!.secure_url);
          }
        );
        uploadStream.end(fileBuffer);
      });
    }

    // Fallback to local storage
    return this.uploadLocal(fileBuffer, folder);
  }

  /**
   * Upload a file to Cloudinary or Local Storage
   */
  static async uploadFile(fileBuffer: Buffer, folder: string = "workforce-pro/documents"): Promise<string> {
    if (this.isCloudinaryConfigured()) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) reject(new AppError("File upload failed", 500));
            else resolve(result!.secure_url);
          }
        );
        uploadStream.end(fileBuffer);
      });
    }

    // Fallback to local storage
    return this.uploadLocal(fileBuffer, folder);
  }

  /**
   * Save file locally
   */
  private static async uploadLocal(fileBuffer: Buffer, folder: string): Promise<string> {
    try {
      const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const uploadsDir = path.join(__dirname, "../../uploads", folder);
      
      console.log(`Uploading locally to: ${uploadsDir}`);

      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, fileName);
      await writeFile(filePath, fileBuffer);

      const baseUrl = process.env.SERVER_URL || "http://localhost:5000";
      const url = `${baseUrl}/uploads/${folder}/${fileName}`;
      console.log(`Local upload successful: ${url}`);
      return url;
    } catch (error) {
      console.error("Local upload failed:", error);
      throw new AppError("Local file upload failed", 500);
    }
  }

  /**
   * Delete a file
   */
  static async deleteFile(publicId: string): Promise<void> {
    if (this.isCloudinaryConfigured()) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.error("Failed to delete file from Cloudinary:", err);
      }
    }
    // Local deletion not implemented for simplicity in this fallback
  }

  /**
   * Extract public ID from Cloudinary URL
   */
  static extractPublicId(url: string): string {
    const parts = url.split("/");
    const filename = parts[parts.length - 1];
    return filename.split(".")[0];
  }
}
