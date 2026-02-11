import { CompanyModel } from "../models/company.model";
import { AppError } from "../middleware/error.middleware";

export class CompanyService {
  static async createCompany(data: any) {
    return await CompanyModel.create(data);
  }

  static async getCompanyById(id: string) {
    const company = await CompanyModel.findById(id);
    if (!company) throw new AppError("Company not found", 404);
    return company;
  }

  static async updateCompany(id: string, data: any) {
    const company = await CompanyModel.findByIdAndUpdate(id, data, { new: true });
    if (!company) throw new AppError("Company not found", 404);
    return company;
  }
}
