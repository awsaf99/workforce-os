import mongoose, { Schema, Document } from "mongoose";
import { SalaryStructure } from "@shared/schema";

export interface ISalaryStructureModel extends Omit<SalaryStructure, "_id">, Document {}

const salaryStructureSchema: Schema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true, unique: true },
    baseSalary: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD" },
    allowances: [{
      name: { type: String, required: true },
      amount: { type: Number, required: true },
    }],
    deductions: [{
      name: { type: String, required: true },
      amount: { type: Number, required: true },
    }],
  },
  { timestamps: true }
);

export const SalaryStructureModel = mongoose.model<ISalaryStructureModel>("SalaryStructure", salaryStructureSchema);
