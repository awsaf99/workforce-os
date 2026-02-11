import { NotificationModel } from "../models/notification.model";
import { Resend } from "resend";
import { UserModel } from "../models/user.model";
import { EmployeeModel } from "../models/employee.model";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export class NotificationService {
  static async createNotification(data: {
    recipientId: string;
    companyId: string;
    title: string;
    message: string;
    type?: "info" | "success" | "warning" | "error";
    link?: string;
    sendEmail?: boolean;
  }) {
    const notification = await NotificationModel.create({
      recipientId: data.recipientId,
      companyId: data.companyId,
      title: data.title,
      message: data.message,
      type: data.type || "info",
      link: data.link,
    });

    if (data.sendEmail && resend) {
      try {
        const user = await UserModel.findById(data.recipientId);
        const employee = await EmployeeModel.findOne({ userId: data.recipientId });
        const email = employee?.email || (user as any)?.email;

        if (email) {
          await resend.emails.send({
            from: "Workforce Pro <notifications@workforce-pro.com>",
            to: email,
            subject: data.title,
            html: `<p>${data.message}</p>${data.link ? `<a href="${process.env.CLIENT_URL}${data.link}">View Details</a>` : ""}`,
          });
        }
      } catch (err) {
        console.error("Failed to send email notification:", err);
      }
    }

    return notification;
  }

  static async getUserNotifications(userId: string, companyId: string) {
    return await NotificationModel.find({ recipientId: userId, companyId }).sort({ createdAt: -1 }).limit(50);
  }

  static async markAsRead(id: string, userId: string) {
    return await NotificationModel.findOneAndUpdate(
      { _id: id, recipientId: userId },
      { isRead: true },
      { new: true }
    );
  }

  static async markAllAsRead(userId: string, companyId: string) {
    return await NotificationModel.updateMany(
      { recipientId: userId, companyId, isRead: false },
      { isRead: true }
    );
  }

  static async sendEmail(to: string, subject: string, html: string) {
    if (!resend) {
      console.warn("Resend not configured, skipping email send");
      return;
    }

    try {
      await resend.emails.send({
        from: "Workforce Pro <notifications@workforce-pro.com>",
        to,
        subject,
        html,
      });
    } catch (err) {
      console.error("Failed to send email:", err);
    }
  }
}
