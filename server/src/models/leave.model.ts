import mongoose, { Schema, Document } from "mongoose";
import { LeaveRequest } from "@shared/schema";

export interface ILeaveRequestModel extends Omit<LeaveRequest, "_id">, Document {}

const leaveRequestSchema: Schema = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    type: { type: String, enum: ["sick", "casual", "vacation", "work_from_home"], required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    managerComment: { type: String },
  },
  { timestamps: true }
);

export const LeaveRequestModel = mongoose.model<ILeaveRequestModel>("LeaveRequest", leaveRequestSchema);
