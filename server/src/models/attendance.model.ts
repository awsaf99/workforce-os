import mongoose, { Schema, Document } from "mongoose";
import { Attendance } from "@shared/schema";

export interface IAttendanceModel extends Omit<Attendance, "_id">, Document {}

const attendanceSchema: Schema = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    date: { type: String, required: true },
    checkIn: { type: String },
    checkOut: { type: String },
    workLocation: { type: String, enum: ["office", "remote"], default: "office" },
    status: { type: String, enum: ["present", "absent", "late", "half_day"], required: true },
  },
  { timestamps: true }
);

export const AttendanceModel = mongoose.model<IAttendanceModel>("Attendance", attendanceSchema);
