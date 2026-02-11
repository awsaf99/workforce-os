import { Schema, model, Document } from "mongoose";
import { Company as ICompany } from "../shared/schema";

export interface ICompanyModel extends Omit<ICompany, "_id">, Document {}

const companySchema = new Schema<ICompanyModel>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    logo: { type: String },
    theme: {
      primaryColor: { type: String, default: "#6366f1" },
    },
    stripeCustomerId: { type: String },
    subscriptionId: { type: String },
    planId: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
    subscriptionStatus: { 
      type: String, 
      enum: ["active", "inactive", "past_due", "trialing", "none"], 
      default: "none" 
    },
  },
  { timestamps: true }
);

export const CompanyModel = model<ICompanyModel>("Company", companySchema);
