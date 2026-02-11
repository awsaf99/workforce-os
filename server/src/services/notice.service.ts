import { NoticeModel } from "../models/notice.model";
import { NotificationService } from "./notification.service";
import { EmployeeModel } from "../models/employee.model";
import { AppError } from "../middleware/error.middleware";

export class NoticeService {
  static async createNotice(data: any, companyId: string, createdBy: string) {
    const notice = await NoticeModel.create({
      ...data,
      companyId,
      createdBy
    });

    // Trigger notifications based on targetType
    let recipientIds: string[] = [];

    if (data.targetType === "global") {
      const employees = await EmployeeModel.find({ companyId });
      recipientIds = employees.map(emp => emp.userId.toString());
    } else if (data.targetType === "individual") {
      recipientIds = data.targetIds;
    } else if (data.targetType === "department") {
      const employees = await EmployeeModel.find({ 
        companyId, 
        departmentId: { $in: data.targetIds } 
      });
      recipientIds = employees.map(emp => emp.userId.toString());
    }

    // Send in-app notifications
    for (const recipientId of recipientIds) {
      await NotificationService.createNotification({
        recipientId,
        companyId,
        title: `New Notice: ${notice.title}`,
        message: notice.content.substring(0, 100) + "...",
        type: "info",
        link: `/noticeboard`
      });

      // Send email notification (optional, but requested)
      // We can fetch user email and send via NotificationService.sendEmail
      const employee = await EmployeeModel.findOne({ userId: recipientId });
      if (employee?.email) {
        await NotificationService.sendEmail(
          employee.email,
          `Notice: ${notice.title}`,
          `
          <h1>${notice.title}</h1>
          <p>${notice.content}</p>
          <hr />
          <p>View more details on your dashboard.</p>
          `
        );
      }
    }

    return notice;
  }

  static async getNotices(userId: string, companyId: string) {
    // Fetch notices where targetType is global OR user is in targetIds OR user's department is in targetIds
    const employee = await EmployeeModel.findOne({ userId, companyId });
    if (!employee) throw new AppError("Employee not found", 404);

    return await NoticeModel.find({
      companyId,
      $or: [
        { targetType: "global" },
        { targetType: "individual", targetIds: userId },
        { targetType: "department", targetIds: employee.departmentId }
      ]
    }).sort({ createdAt: -1 });
  }

  static async getAllNotices(companyId: string) {
    return await NoticeModel.find({ companyId }).sort({ createdAt: -1 });
  }
}
