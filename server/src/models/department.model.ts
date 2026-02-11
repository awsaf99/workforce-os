import { Schema, model, Document } from "mongoose";
import { Department as IDepartment } from "../shared/schema";

export interface IDepartmentModel extends Omit<IDepartment, "_id">, Document {}

const departmentSchema = new Schema<IDepartmentModel>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    name: { type: String, required: true },
    parentDepartmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    managerId: { type: Schema.Types.ObjectId, ref: "Employee" },
  },
  { timestamps: true }
);

// Ensure unique department names per company
departmentSchema.index({ companyId: 1, name: 1 }, { unique: true });

export const DepartmentModel = model<IDepartmentModel>("Department", departmentSchema);
