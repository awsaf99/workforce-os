import { LeaveRequestModel } from "../models/leave.model";
import { LeaveBalanceModel } from "../models/leave-balance.model";
import { AppError } from "../middleware/error.middleware";

export class LeaveService {
  static async getLeaveRequests(filters: any, companyId: string) {
    return await LeaveRequestModel.find({ ...filters, companyId }).populate("employeeId");
  }

  static async createLeaveRequest(data: any, companyId: string) {
    // Check balance before creating
    const balance = await LeaveBalanceModel.findOne({ 
      employeeId: data.employeeId, 
      companyId,
      year: new Date(data.startDate).getFullYear() 
    });

    if (!balance) {
      throw new AppError("Leave balance not initialized for this employee", 400);
    }

    const type = data.type as "sick" | "casual" | "vacation";
    if (balance[type] <= 0) {
      throw new AppError(`Insufficient ${type} leave balance`, 400);
    }

    return await LeaveRequestModel.create({ ...data, companyId });
  }

  static async updateLeaveStatus(id: string, companyId: string, status: string, managerComment?: string) {
    const request = await LeaveRequestModel.findOne({ _id: id, companyId });
    if (!request) throw new AppError("Leave request not found", 404);

    if (status === "approved" && request.status !== "approved") {
      // Deduct from balance
      const balance = await LeaveBalanceModel.findOne({ 
        employeeId: request.employeeId, 
        companyId,
        year: new Date(request.startDate).getFullYear() 
      });

      if (balance) {
        const type = request.type as "sick" | "casual" | "vacation";
        // Calculate days
        const start = new Date(request.startDate);
        const end = new Date(request.endDate);
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        
        if (balance[type] < days) {
          throw new AppError(`Insufficient ${type} leave balance`, 400);
        }

        balance[type] -= days;
        await balance.save();
      }
    }

    request.status = status as any;
    if (managerComment) request.managerComment = managerComment;
    return await request.save();
  }

  static async getLeaveBalance(employeeId: string, companyId: string, year: number) {
    let balance = await LeaveBalanceModel.findOne({ employeeId, companyId, year });
    if (!balance) {
      // Initialize default balance
      balance = await LeaveBalanceModel.create({
        employeeId,
        companyId,
        year,
        sick: 10,
        casual: 12,
        vacation: 15
      });
    }
    return balance;
  }
}
