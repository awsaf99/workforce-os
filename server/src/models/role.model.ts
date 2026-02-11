import { Schema, model, Document } from "mongoose";
import { Role as IRole } from "../shared/schema";

export interface IRoleModel extends Omit<IRole, "_id">, Document {}

const roleSchema = new Schema<IRoleModel>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    name: { type: String, required: true },
    permissions: [{ type: String }],
  },
  { timestamps: true }
);

// Ensure unique role names per company
roleSchema.index({ companyId: 1, name: 1 }, { unique: true });

export const RoleModel = model<IRoleModel>("Role", roleSchema);
