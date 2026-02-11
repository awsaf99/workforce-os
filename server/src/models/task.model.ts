import mongoose, { Schema, Document } from "mongoose";

interface IComment {
  userId: mongoose.Types.ObjectId;
  text: string;
  createdAt: Date;
}

interface ISubtask {
  title: string;
  isCompleted: boolean;
}

interface IActivity {
  userId: mongoose.Types.ObjectId;
  action: string;
  details?: string;
  createdAt: Date;
}

export interface ITask extends Document {
  projectId: mongoose.Types.ObjectId;
  companyId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: mongoose.Types.ObjectId;
  dueDate?: Date;
  attachments: string[];
  comments: IComment[];
  subtasks: ISubtask[];
  activityLog: IActivity[];
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const subtaskSchema = new Schema<ISubtask>({
  title: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
});

const activitySchema = new Schema<IActivity>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true },
  details: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const taskSchema = new Schema<ITask>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["todo", "in_progress", "review", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    dueDate: { type: Date },
    attachments: [{ type: String }],
    comments: [commentSchema],
    subtasks: [subtaskSchema],
    activityLog: [activitySchema],
  },
  { timestamps: true }
);

export const TaskModel = mongoose.model<ITask>("Task", taskSchema);
