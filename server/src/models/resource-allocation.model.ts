import mongoose, { Schema, Document } from "mongoose";

export interface IResourceAllocation extends Document {
  companyId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  employeeId: mongoose.Types.ObjectId;
  hoursAllocated: number;
  percentage: number;
  startDate: Date;
  endDate?: Date;
}

const resourceAllocationSchema = new Schema<IResourceAllocation>({
  companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
  projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
  hoursAllocated: { type: Number, required: true, min: 0 },
  percentage: { type: Number, required: true, min: 0, max: 100 },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
});

export const ResourceAllocationModel = mongoose.model<IResourceAllocation>(
  "ResourceAllocation",
  resourceAllocationSchema
);
