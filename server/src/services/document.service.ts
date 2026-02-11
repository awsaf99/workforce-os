import { DocumentModel } from "../models/document.model";
import { AppError } from "../middleware/error.middleware";

export class DocumentService {
  static async getDocuments(employeeId: string, companyId: string) {
    return await DocumentModel.find({ employeeId, companyId });
  }

  static async uploadDocument(data: any, companyId: string) {
    return await DocumentModel.create({ ...data, companyId });
  }

  static async deleteDocument(id: string, companyId: string) {
    const doc = await DocumentModel.findOneAndDelete({ _id: id, companyId });
    if (!doc) throw new AppError("Document not found", 404);
    return doc;
  }
}
