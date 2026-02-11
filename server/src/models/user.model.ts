import mongoose, { Schema, Document } from "mongoose";
import { User } from "@shared/schema";

export interface IUserModel extends Omit<User, "_id">, Document {}

const userSchema: Schema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "hr", "employee"], default: "employee" },
    roleId: { type: Schema.Types.ObjectId, ref: "Role" },
    companyId: { type: Schema.Types.ObjectId, ref: "Company" },
    isSuperAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUserModel>("User", userSchema);
