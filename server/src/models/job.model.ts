import mongoose, { Schema, Document } from "mongoose";
import { Job } from "@shared/schema";

export interface IJobModel extends Omit<Job, "_id">, Document {}

const jobSchema: Schema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    location: { type: String },
    type: { type: String, enum: ["full-time", "part-time", "contract", "remote"], default: "full-time" },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    salaryRange: { type: String },
  },
  { timestamps: true }
);

export const JobModel = mongoose.model<IJobModel>("Job", jobSchema);
