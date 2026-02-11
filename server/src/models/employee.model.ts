import mongoose, { Schema, Document } from "mongoose";
import { Employee } from "@shared/schema";

export interface IEmployeeModel extends Omit<Employee, "_id" | "dateJoined" | "lastActive">, Document {
  dateJoined: Date;
  lastActive?: Date;
}

const employeeSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    department: { type: String },
    designation: { type: String, required: true },
    dateJoined: { type: Date, required: true },
    profilePicture: { type: String },
    currentStatus: { type: String, enum: ["online", "away", "busy", "offline", "meeting"], default: "offline" },
    lastActive: { type: Date },
    emergencyContact: {
      name: { type: String },
      relationship: { type: String },
      phone: { type: String },
    },
  },
  { timestamps: true }
);

export const EmployeeModel = mongoose.model<IEmployeeModel>("Employee", employeeSchema);
