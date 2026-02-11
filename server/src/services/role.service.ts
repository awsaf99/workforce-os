import { RoleModel } from "../models/role.model";
import { AppError } from "../middleware/error.middleware";

export class RoleService {
  static async createRole(data: any) {
    return await RoleModel.create(data);
  }

  static async getRolesByCompany(companyId: string) {
    return await RoleModel.find({ companyId });
  }

  static async updateRole(id: string, companyId: string, data: any) {
    const role = await RoleModel.findOneAndUpdate({ _id: id, companyId }, data, { new: true });
    if (!role) throw new AppError("Role not found", 404);
    return role;
  }

  static async deleteRole(id: string, companyId: string) {
    const role = await RoleModel.findOneAndDelete({ _id: id, companyId });
    if (!role) throw new AppError("Role not found", 404);
    return role;
  }
}
