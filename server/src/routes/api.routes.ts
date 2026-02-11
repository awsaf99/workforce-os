import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { EmployeeController } from "../controllers/employee.controller";
import { AttendanceController } from "../controllers/attendance.controller";
import { StatsController } from "../controllers/stats.controller";
import { LeaveController } from "../controllers/leave.controller";
import { DocumentController } from "../controllers/document.controller";
import { PerformanceController } from "../controllers/performance.controller";
import { CompanyController } from "../controllers/company.controller";
import { RoleController } from "../controllers/role.controller";
import { DepartmentController } from "../controllers/department.controller";
import { NotificationController } from "../controllers/notification.controller";
import { NoticeController } from "../controllers/notice.controller";
import { ProjectController } from "../controllers/project.controller";
import { TaskController } from "../controllers/task.controller";
import { PresenceController } from "../controllers/presence.controller";
import { RecruitmentController } from "../controllers/recruitment.controller";
import { PayrollController } from "../controllers/payroll.controller";
import { UploadController } from "../controllers/upload.controller";
import { protect, authorize, checkSubscription } from "../middleware/auth.middleware";
import { checkPermission } from "../middleware/rbac.middleware";
import ChatRoutes from "./chat.routes";
import superadminRoutes from "./superadmin.routes";

const router = Router();

// Auth Routes
router.post("/auth/login", AuthController.login);
router.post("/auth/register", AuthController.register);
router.post("/auth/logout", AuthController.logout);
router.get("/auth/me", protect, AuthController.me);
router.post("/auth/refresh", AuthController.refresh);
router.get("/auth/profile", protect, AuthController.getProfile);
router.patch("/auth/profile", protect, AuthController.updateProfile);
router.patch("/auth/password", protect, AuthController.updatePassword);

// Employee Routes
router.get("/employees", protect, checkPermission("employee:view"), EmployeeController.getAll);
router.get("/employees/:id", protect, checkPermission("employee:view"), EmployeeController.getOne);
router.post("/employees", protect, checkPermission("employee:create"), EmployeeController.create);
router.put("/employees/:id", protect, checkPermission("employee:update"), EmployeeController.update);
router.delete("/employees/:id", protect, checkPermission("employee:delete"), EmployeeController.delete);

// Attendance Routes
router.get("/attendance", protect, AttendanceController.list);
router.post("/attendance/check-in", protect, AttendanceController.checkIn);
router.put("/attendance/check-out/:id", protect, AttendanceController.checkOut);

// Presence Routes
router.get("/presence/summary", protect, PresenceController.getWorkforceSummary);
router.patch("/presence/status", protect, PresenceController.updateStatus);

// Stats Routes
router.get("/stats", protect, StatsController.getDashboardStats);
router.get("/stats/employee", protect, StatsController.getEmployeeDashboardStats);
router.get("/stats/attendance-trends", protect, StatsController.getAttendanceTrends);
router.get("/stats/department-stats", protect, StatsController.getDepartmentStats);

// Leave Routes
router.get("/leaves", protect, LeaveController.list);
router.post("/leaves", protect, checkPermission("leave:request"), LeaveController.create);
router.patch("/leaves/:id/status", protect, checkPermission("leave:approve"), LeaveController.updateStatus);
router.get("/leaves/balance/:employeeId", protect, LeaveController.getBalance);

// Document Routes
router.get("/documents/:employeeId", protect, DocumentController.list);
router.post("/documents", protect, DocumentController.upload);
router.delete("/documents/:id", protect, DocumentController.delete);

// Performance Routes
router.get("/performance", protect, PerformanceController.list);
router.post("/performance", protect, PerformanceController.create);
router.patch("/performance/:id", protect, PerformanceController.update);
router.get("/performance/trends/:employeeId", protect, PerformanceController.getTrends);

// Company Routes
router.get("/company", protect, CompanyController.get);
router.patch("/company", protect, checkPermission("company:update"), CompanyController.update);

// Role Routes
router.get("/roles", protect, RoleController.list);
router.post("/roles", protect, checkPermission("role:create"), RoleController.create);
router.patch("/roles/:id", protect, checkPermission("role:update"), RoleController.update);
router.delete("/roles/:id", protect, checkPermission("role:delete"), RoleController.delete);

// Department Routes
router.get("/departments", protect, DepartmentController.list);
router.post("/departments", protect, checkPermission("department:create"), DepartmentController.create);
router.patch("/departments/:id", protect, checkPermission("department:update"), DepartmentController.update);
router.delete("/departments/:id", protect, checkPermission("department:delete"), DepartmentController.delete);

// Notification Routes
router.get("/notifications", protect, NotificationController.list);
router.patch("/notifications/:id/read", protect, NotificationController.markRead);
router.post("/notifications/read-all", protect, NotificationController.markAllRead);

// Notice Routes
router.get("/notices", protect, NoticeController.list);
router.get("/notices/all", protect, checkPermission("notice:manage"), NoticeController.listAll);
router.post("/notices", protect, checkPermission("notice:manage"), NoticeController.create);

// Project Routes
router.get("/projects", protect, checkSubscription, checkPermission("project:view"), ProjectController.list);
router.post("/projects", protect, checkSubscription, checkPermission("project:create"), ProjectController.create);
router.get("/projects/:id", protect, checkSubscription, checkPermission("project:view"), ProjectController.getOne);
router.patch("/projects/:id", protect, checkSubscription, checkPermission("project:update"), ProjectController.update);
router.delete("/projects/:id", protect, checkSubscription, checkPermission("project:delete"), ProjectController.delete);
router.post("/projects/:id/members", protect, checkSubscription, checkPermission("project:update"), ProjectController.addMember);
router.delete("/projects/:id/members", protect, checkSubscription, checkPermission("project:update"), ProjectController.removeMember);
router.get("/projects/:id/allocations", protect, checkSubscription, checkPermission("project:view"), ProjectController.getResourceAllocations);
router.post("/resource-allocations", protect, checkSubscription, checkPermission("project:update"), ProjectController.allocateResource);
router.get("/resource-allocations", protect, checkSubscription, checkPermission("project:view"), ProjectController.getAllResourceAllocations);

// Task Routes
router.get("/projects/:projectId/tasks", protect, checkPermission("task:view"), TaskController.list);
router.post("/tasks", protect, checkPermission("task:create"), TaskController.create);
router.get("/tasks/my-tasks", protect, TaskController.getMyTasks);
router.get("/tasks/:id", protect, checkPermission("task:view"), TaskController.getOne);
router.patch("/tasks/:id", protect, checkPermission("task:update"), TaskController.update);
router.delete("/tasks/:id", protect, checkPermission("task:delete"), TaskController.delete);
router.post("/tasks/:id/comments", protect, checkPermission("task:view"), TaskController.addComment);
router.patch("/tasks/:id/status", protect, checkPermission("task:update"), TaskController.updateStatus);
router.post("/tasks/:id/subtasks", protect, checkPermission("task:update"), TaskController.addSubtask);
router.patch("/tasks/:id/subtasks/:subtaskId/toggle", protect, checkPermission("task:update"), TaskController.toggleSubtask);

// Recruitment Routes
router.get("/jobs", protect, RecruitmentController.listJobs);
router.post("/jobs", protect, checkPermission("employee:create"), RecruitmentController.createJob);
router.get("/applicants", protect, RecruitmentController.listApplicants);
router.patch("/applicants/:id", protect, checkPermission("employee:create"), RecruitmentController.updateApplicant);
router.post("/applicants/:id/hire", protect, checkPermission("employee:create"), RecruitmentController.hire);

// Payroll Routes
router.get("/payroll/summary", protect, checkPermission("employee:view"), PayrollController.getSummary);
router.post("/payroll/generate", protect, checkPermission("employee:create"), PayrollController.generate);
router.get("/payroll/payslips/:employeeId", protect, PayrollController.getEmployeePayslips);
router.get("/payroll/my-payslips", protect, PayrollController.getEmployeePayslips);
router.put("/payroll/salary/:employeeId", protect, checkPermission("employee:update"), PayrollController.updateSalary);

// Upload Routes
router.post("/upload/image", protect, UploadController.uploadMiddleware, UploadController.uploadImage);
router.post("/upload/file", protect, UploadController.uploadMiddleware, UploadController.uploadFile);

// Chat Routes
router.use("/chat", protect, checkSubscription, ChatRoutes);

// Super Admin Routes
router.use("/superadmin", superadminRoutes);

export default router;
