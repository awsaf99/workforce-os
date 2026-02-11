import mongoose, { Schema, Document } from "mongoose";
import { LeaveBalance } from "@shared/schema";

export interface ILeaveBalanceModel extends Omit<LeaveBalance, "_id">, Document {}

const leaveBalanceSchema: Schema = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    sick: { type: Number, default: 10 },
    casual: { type: Number, default: 12 },
    vacation: { type: Number, default: 15 },
    year: { type: Number, required: true },
  },
  { timestamps: true }
);

export const LeaveBalanceModel = mongoose.model<ILeaveBalanceModel>("LeaveBalance", leaveBalanceSchema);
