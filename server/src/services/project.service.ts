import mongoose from "mongoose";
import { ProjectModel } from "../models/project.model";
import { TaskModel } from "../models/task.model";
import { ResourceAllocationModel } from "../models/resource-allocation.model";
import { AppError } from "../middleware/error.middleware";

export class ProjectService {
  static async createProject(data: any, companyId: string) {
    return await ProjectModel.create({
      ...data,
      companyId,
    });
  }

  static async getProjects(companyId: string, filter: any = {}) {
    const projects = await ProjectModel.find({ companyId, ...filter })
      .populate("managerId", "username")
      .populate("teamMembers", "username")
      .populate("departmentId")
      .lean()
      .sort({ createdAt: -1 });

    const progressData = await TaskModel.aggregate([
      { $match: { companyId: new mongoose.Types.ObjectId(companyId) } },
      { $group: {
          _id: "$projectId",
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
          overdueTasks: { $sum: { $cond: [{ $and: [{ $ne: ["$status", "done"] }, { $lt: ["$dueDate", new Date()] }] }, 1, 0] } }
      }}
    ]);

    const progressMap = new Map(progressData.map(p => [p._id.toString(), p]));

    return projects.map(project => {
      const stats = progressMap.get(project._id.toString());
      return {
        ...project,
        progress: stats?.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0,
        totalTasks: stats?.totalTasks || 0,
        completedTasks: stats?.completedTasks || 0,
        overdueTasks: stats?.overdueTasks || 0
      };
    });
  }

  static async getProjectById(id: string, companyId: string) {
    const project = await ProjectModel.findOne({ _id: id, companyId })
      .populate("managerId", "username")
      .populate("teamMembers", "username")
      .populate("departmentId")
      .lean();
    
    if (!project) throw new AppError("Project not found", 404);

    const tasks = await TaskModel.find({ projectId: id, companyId });
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const overdueTasks = tasks.filter(t => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < new Date()).length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return { ...project, progress, totalTasks, completedTasks, overdueTasks };
  }

  static async updateProject(id: string, data: any, companyId: string) {
    const project = await ProjectModel.findOneAndUpdate(
      { _id: id, companyId },
      data,
      { new: true }
    );
    
    if (!project) throw new AppError("Project not found", 404);
    return project;
  }

  static async deleteProject(id: string, companyId: string) {
    const project = await ProjectModel.findOneAndDelete({ _id: id, companyId });
    if (!project) throw new AppError("Project not found", 404);
    return project;
  }

  static async addTeamMember(projectId: string, userId: string, companyId: string) {
    const project = await ProjectModel.findOneAndUpdate(
      { _id: projectId, companyId },
      { $addToSet: { teamMembers: userId } },
      { new: true }
    );
    
    if (!project) throw new AppError("Project not found", 404);
    return project;
  }

  static async removeTeamMember(projectId: string, userId: string, companyId: string) {
    const project = await ProjectModel.findOneAndUpdate(
      { _id: projectId, companyId },
      { $pull: { teamMembers: userId } },
      { new: true }
    );
    
    if (!project) throw new AppError("Project not found", 404);
    return project;
  }

  static async allocateResource(data: any, companyId: string) {
    return await ResourceAllocationModel.create({
      ...data,
      companyId,
    });
  }

  static async getResourceAllocations(projectId: string, companyId: string) {
    return await ResourceAllocationModel.find({ projectId, companyId })
      .populate("employeeId", "firstName lastName email");
  }

  static async getAllResourceAllocations(companyId: string) {
    return await ResourceAllocationModel.find({ companyId })
      .populate("employeeId", "firstName lastName email")
      .populate("projectId", "name");
  }
}
