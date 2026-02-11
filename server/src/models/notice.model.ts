import mongoose, { Schema, Document } from "mongoose";

export interface INotice extends Document {
  companyId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  targetType: "global" | "individual" | "department";
  targetIds: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const noticeSchema = new Schema<INotice>({
  companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  targetType: { 
    type: String, 
    enum: ["global", "individual", "department"], 
    default: "global" 
  },
  targetIds: [{ type: Schema.Types.ObjectId }],
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now }
});

export const NoticeModel = mongoose.model<INotice>("Notice", noticeSchema);
