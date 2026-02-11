import mongoose, { Schema, Document } from "mongoose";
import { PerformanceReview } from "@shared/schema";

export interface IPerformanceReviewModel extends Omit<PerformanceReview, "_id">, Document {}

const performanceReviewSchema: Schema = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    reviewerId: { type: Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["manager", "self"], default: "manager" },
    period: { type: String, required: true },
    metrics: {
      productivity: { type: Number, min: 1, max: 5, required: true },
      communication: { type: Number, min: 1, max: 5, required: true },
      teamwork: { type: Number, min: 1, max: 5, required: true },
      reliability: { type: Number, min: 1, max: 5, required: true },
    },
    feedback: { type: String, required: true },
    goals: { type: String },
    reviewDate: { type: String, required: true },
    status: { type: String, enum: ["draft", "submitted", "finalized"], default: "submitted" },
  },
  { timestamps: true }
);

export const PerformanceReviewModel = mongoose.model<IPerformanceReviewModel>("PerformanceReview", performanceReviewSchema);
