import { AttendanceModel } from "../models/attendance.model";
import { AppError } from "../middleware/error.middleware";

export class AttendanceService {
  static async getAttendance(filters: any, companyId: string) {
    return await AttendanceModel.find({ ...filters, companyId }).populate("employeeId");
  }

  static async checkIn(data: any, companyId: string) {
    const checkInData = {
      ...data,
      companyId,
      date: data.date || new Date().toISOString().split('T')[0],
      checkIn: data.checkIn || new Date().toISOString(),
      workLocation: data.workLocation || "office",
      status: data.status || "present"
    };

    // Update employee status to online
    const { EmployeeModel } = require("../models/employee.model");
    await EmployeeModel.updateOne(
      { _id: data.employeeId },
      { currentStatus: "online", lastActive: new Date() }
    );

    return await AttendanceModel.create(checkInData);
  }

  static async checkOut(id: string, companyId: string, data: any) {
    const record = await AttendanceModel.findOneAndUpdate({ _id: id, companyId }, data, { new: true });
    if (!record) throw new AppError("Attendance record not found", 404);

    // Update employee status to offline
    const { EmployeeModel } = require("../models/employee.model");
    await EmployeeModel.updateOne(
      { _id: record.employeeId },
      { currentStatus: "offline", lastActive: new Date() }
    );

    return record;
  }
}
