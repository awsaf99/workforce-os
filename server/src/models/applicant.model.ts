import mongoose, { Schema, Document } from "mongoose";
import { Applicant } from "@shared/schema";

export interface IApplicantModel extends Omit<Applicant, "_id">, Document {}

const applicantSchema: Schema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    resumeUrl: { type: String },
    status: { type: String, enum: ["applied", "screening", "interview", "offered", "rejected", "hired"], default: "applied" },
    appliedDate: { type: Date, default: Date.now },
    notes: { type: String },
  },
  { timestamps: true }
);

export const ApplicantModel = mongoose.model<IApplicantModel>("Applicant", applicantSchema);
