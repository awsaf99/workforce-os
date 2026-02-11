import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  companyId: mongoose.Types.ObjectId;
  departmentId?: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  startDate: Date;
  endDate?: Date;
  managerId?: mongoose.Types.ObjectId;
  teamMembers: mongoose.Types.ObjectId[];
  attachments: string[];
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    name: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["planning", "active", "on_hold", "completed", "cancelled"],
      default: "planning",
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    managerId: { type: Schema.Types.ObjectId, ref: "User" },
    teamMembers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    attachments: [{ type: String }],
  },
  { timestamps: true }
);

export const ProjectModel = mongoose.model<IProject>("Project", projectSchema);
