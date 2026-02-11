import mongoose, { Schema, Document } from "mongoose";
import { Payslip } from "@shared/schema";

export interface IPayslipModel extends Omit<Payslip, "_id">, Document {}

const payslipSchema: Schema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    earnings: [{
      name: { type: String, required: true },
      amount: { type: Number, required: true },
    }],
    deductions: [{
      name: { type: String, required: true },
      amount: { type: Number, required: true },
    }],
    netAmount: { type: Number, required: true },
    status: { type: String, enum: ["draft", "published", "paid"], default: "draft" },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Unique index for employee per month/year
payslipSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

export const PayslipModel = mongoose.model<IPayslipModel>("Payslip", payslipSchema);
