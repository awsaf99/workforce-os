import { EmployeeModel } from "../models/employee.model";
import { AppError } from "../middleware/error.middleware";

export class PresenceService {
  static async updateStatus(employeeId: string, companyId: string, status: string) {
    const employee = await EmployeeModel.findOneAndUpdate(
      { _id: employeeId, companyId },
      { currentStatus: status, lastActive: new Date() },
      { new: true }
    );
    if (!employee) throw new AppError("Employee not found", 404);
    return employee;
  }

  static async getWorkforceSummary(companyId: string) {
    const totalEmployees = await EmployeeModel.countDocuments({ companyId });
    const onlineCount = await EmployeeModel.countDocuments({ 
      companyId, 
      currentStatus: { $in: ["online", "busy", "meeting"] } 
    });
    
    // Recent activity (last 30 mins)
    const activeThreshold = new Date(Date.now() - 30 * 60 * 1000);
    const recentActive = await EmployeeModel.countDocuments({
      companyId,
      lastActive: { $gte: activeThreshold }
    });

    const activeList = await EmployeeModel.find({ 
      companyId, 
      currentStatus: { $ne: "offline" } 
    }).select("firstName lastName currentStatus lastActive designation").limit(10);

    return {
      total: totalEmployees,
      online: onlineCount,
      recentActive,
      activeEmployees: activeList
    };
  }
}
