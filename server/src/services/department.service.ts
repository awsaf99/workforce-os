import { DepartmentModel } from "../models/department.model";
import { AppError } from "../middleware/error.middleware";

export class DepartmentService {
  static async createDepartment(data: any) {
    return await DepartmentModel.create(data);
  }

  static async getDepartmentsByCompany(companyId: string) {
    return await DepartmentModel.find({ companyId }).populate("managerId").populate("parentDepartmentId");
  }

  static async updateDepartment(id: string, companyId: string, data: any) {
    const dept = await DepartmentModel.findOneAndUpdate({ _id: id, companyId }, data, { new: true });
    if (!dept) throw new AppError("Department not found", 404);
    return dept;
  }

  static async deleteDepartment(id: string, companyId: string) {
    // Check if it has sub-departments
    const hasChildren = await DepartmentModel.exists({ parentDepartmentId: id });
    if (hasChildren) throw new AppError("Cannot delete department with sub-departments", 400);
    
    const dept = await DepartmentModel.findOneAndDelete({ _id: id, companyId });
    if (!dept) throw new AppError("Department not found", 404);
    return dept;
  }
}
