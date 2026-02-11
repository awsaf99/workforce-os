import { Schema, model, Document } from "mongoose";
import { Notification as INotification } from "../shared/schema";

export interface INotificationModel extends Omit<INotification, "_id">, Document {}

const notificationSchema = new Schema<INotificationModel>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["info", "success", "warning", "error"], default: "info" },
    isRead: { type: Boolean, default: false },
    link: { type: String },
  },
  { timestamps: true }
);

export const NotificationModel = model<INotificationModel>("Notification", notificationSchema);
