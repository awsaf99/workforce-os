import mongoose from "mongoose";
import { Request, Response, NextFunction } from "express";
import { EmployeeModel } from "../models/employee.model";
import { AttendanceModel } from "../models/attendance.model";
import { LeaveRequestModel } from "../models/leave.model";
import { TaskModel } from "../models/task.model";
import { ProjectModel } from "../models/project.model";
import { LeaveBalanceModel } from "../models/leave-balance.model";
import { PerformanceReviewModel } from "../models/performance.model";

export class StatsController {
  static async getDashboardStats(req: any, res: Response, next: NextFunction) {
    try {
      const companyId = req.user.companyId;
      const totalEmployees = await EmployeeModel.countDocuments({ companyId });
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const presentToday = await AttendanceModel.countDocuments({
        companyId,
        date: { $gte: today.toISOString().split('T')[0] },
        status: "present"
      });

      const pendingLeaves = await LeaveRequestModel.countDocuments({
        companyId,
        status: "pending"
      });

      res.json({
        status: "success",
        data: {
          totalEmployees,
          presentToday,
          pendingLeaves
        }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAttendanceTrends(req: any, res: Response, next: NextFunction) {
    try {
      const companyId = req.user.companyId;
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      const trends = await AttendanceModel.aggregate([
        {
          $match: {
            companyId: new mongoose.Types.ObjectId(companyId),
            date: { $gte: sixMonthsAgo.toISOString().split('T')[0] }
          }
        },
        {
          $group: {
            _id: { $substr: ["$date", 0, 7] },
            presentCount: {
              $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] }
            },
            totalCount: { $sum: 1 }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      let delta = 0;
      if (trends.length >= 2) {
        const last = (trends[trends.length - 1].presentCount / trends[trends.length - 1].totalCount) * 100;
        const prev = (trends[trends.length - 2].presentCount / trends[trends.length - 2].totalCount) * 100;
        delta = Number((last - prev).toFixed(2));
      }

      res.json({ status: "success", data: { trends, delta } });
    } catch (err) {
      next(err);
    }
  }

  static async getDepartmentStats(req: any, res: Response, next: NextFunction) {
    try {
      const companyId = req.user.companyId;
      const stats = await EmployeeModel.aggregate([
        { $match: { companyId: new mongoose.Types.ObjectId(companyId) } },
        {
          $group: {
            _id: "$departmentId", // Group by departmentId now
            count: { $sum: 1 },
            employeeIds: { $push: "$_id" }
          }
        },
        {
          $lookup: {
            from: "departments",
            localField: "_id",
            foreignField: "_id",
            as: "department"
          }
        },
        { $unwind: "$department" },
        // Productivity lookup
        {
          $lookup: {
            from: "performancereviews",
            let: { empIds: "$employeeIds" },
            pipeline: [
              { $match: { 
                $expr: { $in: ["$employeeId", "$$empIds"] },
                type: "manager",
                status: "finalized"
              } },
              { $group: { 
                _id: null, 
                avgScore: { $avg: { $add: ["$metrics.productivity", "$metrics.communication", "$metrics.teamwork", "$metrics.reliability"] } } 
              } },
              { $project: { _id: 0, avgScore: { $divide: ["$avgScore", 4] } } }
            ],
            as: "productivityStats"
          }
        },
        // Attendance lookup
        {
          $lookup: {
            from: "attendances",
            let: { empIds: "$employeeIds" },
            pipeline: [
              { $match: { 
                $expr: { $in: ["$employeeId", "$$empIds"] }
              } },
              { $group: { 
                _id: null, 
                present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
                total: { $sum: 1 }
              } }
            ],
            as: "attendanceStats"
          }
        },
        {
          $project: {
            _id: 1,
            count: 1,
            name: "$department.name",
            avgProductivity: { $ifNull: [{ $arrayElemAt: ["$productivityStats.avgScore", 0] }, 0] },
            avgAttendance: { 
              $cond: [
                { $gt: [{ $arrayElemAt: ["$attendanceStats.total", 0] }, 0] },
                { $multiply: [
                  { $divide: [
                    { $arrayElemAt: ["$attendanceStats.present", 0] },
                    { $arrayElemAt: ["$attendanceStats.total", 0] }
                  ] },
                  100
                ] },
                0
              ]
            }
          }
        }
      ]);
      res.json({ status: "success", data: { stats } });
    } catch (err) {
      next(err);
    }
  }

  static async getEmployeeDashboardStats(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const companyId = req.user.companyId;
      
      const employee = await EmployeeModel.findOne({ userId, companyId });
      if (!employee) {
        return res.status(404).json({ status: "error", message: "Employee not found" });
      }

      const employeeId = employee._id;

      // Tasks summary
      const tasks = await TaskModel.find({ assignedTo: userId, companyId });
      const taskSummary = {
        todo: tasks.filter(t => t.status === "todo").length,
        in_progress: tasks.filter(t => t.status === "in_progress").length,
        review: tasks.filter(t => t.status === "review").length,
        done: tasks.filter(t => t.status === "done").length,
        total: tasks.length
      };

      // Upcoming deadlines (next 7 days)
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      const upcomingTasks = tasks.filter(t => t.dueDate && t.dueDate <= nextWeek && t.status !== "done");

      // Leave Balance
      const leaveBalance = await LeaveBalanceModel.findOne({ employeeId, companyId, year: new Date().getFullYear() });

      // Recent Attendance (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const attendance = await AttendanceModel.find({
        employeeId,
        companyId,
        date: { $gte: thirtyDaysAgo.toISOString().split('T')[0] }
      }).sort({ date: -1 });

      // My Projects
      const projects = await ProjectModel.find({
        companyId,
        $or: [
          { managerId: userId },
          { teamMembers: userId }
        ]
      }).limit(5);

      res.json({
        status: "success",
        data: {
          taskSummary,
          upcomingTasks,
          leaveBalance,
          attendance,
          projects
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
