import mongoose, { Schema, Document } from "mongoose";
import { EmployeeDocument } from "@shared/schema";

export interface IDocumentModel extends Omit<EmployeeDocument, "_id">, Document {}

const documentSchema: Schema = new Schema(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    name: { type: String, required: true },
    type: { type: String, enum: ["contract", "id_proof", "certification", "other"], required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const DocumentModel = mongoose.model<IDocumentModel>("Document", documentSchema);
