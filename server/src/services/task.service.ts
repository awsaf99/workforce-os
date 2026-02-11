import { TaskModel } from "../models/task.model";
import { AppError } from "../middleware/error.middleware";

export class TaskService {
  private static async logActivity(taskId: string, userId: string, action: string, details?: string, companyId?: string) {
    await TaskModel.updateOne(
      { _id: taskId },
      { $push: { activityLog: { userId, action, details, createdAt: new Date() } } }
    );
  }

  static async createTask(data: any, companyId: string, userId: string) {
    const task = await TaskModel.create({
      ...data,
      companyId,
    });
    await this.logActivity(task._id.toString(), userId, "created", "Task created");
    return task;
  }

  static async getTasks(projectId: string, companyId: string) {
    return await TaskModel.find({ projectId, companyId })
      .populate("assignedTo", "username")
      .sort({ createdAt: -1 });
  }

  static async getTaskById(id: string, companyId: string) {
    const task = await TaskModel.findOne({ _id: id, companyId })
      .populate("assignedTo", "username")
      .populate("comments.userId", "username");
    
    if (!task) throw new AppError("Task not found", 404);
    return task;
  }

  static async updateTask(id: string, data: any, companyId: string, userId?: string) {
    const task = await TaskModel.findOneAndUpdate(
      { _id: id, companyId },
      data,
      { new: true }
    );
    
    if (!task) throw new AppError("Task not found", 404);
    if (userId) await this.logActivity(id, userId, "updated", "Task details updated");
    return task;
  }

  static async deleteTask(id: string, companyId: string) {
    const task = await TaskModel.findOneAndDelete({ _id: id, companyId });
    if (!task) throw new AppError("Task not found", 404);
    return task;
  }

  static async addComment(taskId: string, userId: string, text: string, companyId: string) {
    const task = await TaskModel.findOneAndUpdate(
      { _id: taskId, companyId },
      {
        $push: {
          comments: {
            userId,
            text,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    ).populate("comments.userId", "username");
    
    if (!task) throw new AppError("Task not found", 404);
    await this.logActivity(taskId, userId, "commented", `Added comment: ${text.substring(0, 20)}...`);
    return task;
  }

  static async updateStatus(taskId: string, status: string, companyId: string, userId?: string) {
    const task = await TaskModel.findOneAndUpdate(
      { _id: taskId, companyId },
      { status },
      { new: true }
    );
    
    if (!task) throw new AppError("Task not found", 404);
    if (userId) await this.logActivity(taskId, userId, "status_changed", `Changed status to ${status}`);
    return task;
  }

  static async addSubtask(taskId: string, title: string, companyId: string, userId: string) {
    const task = await TaskModel.findOneAndUpdate(
      { _id: taskId, companyId },
      { $push: { subtasks: { title, isCompleted: false } } },
      { new: true }
    );
    if (!task) throw new AppError("Task not found", 404);
    await this.logActivity(taskId, userId, "subtask_added", `Added checklist item: ${title}`);
    return task;
  }

  static async toggleSubtask(taskId: string, subtaskId: string, companyId: string, userId: string) {
    const task = await TaskModel.findOne({ _id: taskId, companyId });
    if (!task) throw new AppError("Task not found", 404);

    const subtask = (task.subtasks as any).id(subtaskId);
    if (!subtask) throw new AppError("Subtask not found", 404);

    subtask.isCompleted = !subtask.isCompleted;
    await task.save();
    
    await this.logActivity(taskId, userId, "subtask_toggled", `${subtask.isCompleted ? 'Completed' : 'Incomplete'}: ${subtask.title}`);
    return task;
  }

  static async getTasksByUser(userId: string, companyId: string) {
    return await TaskModel.find({ assignedTo: userId, companyId })
      .populate("projectId", "name")
      .sort({ dueDate: 1 });
  }
}
