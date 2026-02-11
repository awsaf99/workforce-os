import mongoose, { Schema, Document } from "mongoose";

export interface IConversation extends Document {
  participants: mongoose.Types.ObjectId[];
  type: 'direct' | 'group' | 'department';
  name?: string; // For group/department chats
  departmentId?: mongoose.Types.ObjectId; // For department chats
  lastMessage?: mongoose.Types.ObjectId;
  lastMessageAt?: Date;
  admins: mongoose.Types.ObjectId[]; // For group chats
  createdBy: mongoose.Types.ObjectId;
}

const conversationSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
    type: { 
      type: String, 
      enum: ["direct", "group", "department"], 
      default: "direct" 
    },
    name: { type: String },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    lastMessage: { type: Schema.Types.ObjectId, ref: "Message" },
    lastMessageAt: { type: Date, default: Date.now },
    admins: [{ type: Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// Index for faster queries
conversationSchema.index({ participants: 1 });
conversationSchema.index({ departmentId: 1 });
conversationSchema.index({ lastMessageAt: -1 });

export const ConversationModel = mongoose.model<IConversation>("Conversation", conversationSchema);
