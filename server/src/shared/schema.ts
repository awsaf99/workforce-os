import { z } from "zod";

export const insertCompanySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  slug: z.string().min(1, "Slug is required"),
  logo: z.string().optional(),
  theme: z.object({
    primaryColor: z.string().default("#6366f1"),
  }).default({ primaryColor: "#6366f1" }),
  stripeCustomerId: z.string().optional(),
  subscriptionId: z.string().optional(),
  planId: z.enum(["free", "pro", "enterprise"]).default("free"),
  subscriptionStatus: z.enum(["active", "inactive", "past_due", "trialing", "none"]).default("none"),
});

export const insertRoleSchema = z.object({
  companyId: z.any(),
  name: z.string().min(1, "Role name is required"),
  permissions: z.array(z.string()).default([]),
});

export const insertDepartmentSchema = z.object({
  companyId: z.any(),
  name: z.string().min(1, "Department name is required"),
  parentDepartmentId: z.any().optional(),
  managerId: z.any().optional(),
});

// Zod Schemas (mirroring the Mongoose models structure)
export const insertUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "hr", "employee"]).default("employee"), // Legacy role field
  roleId: z.any().optional(), // Dynamic Role ID
  companyId: z.any().optional(),
  isSuperAdmin: z.boolean().default(false),
});

export const registerSchema = insertUserSchema.extend({
  companyName: z.string().min(1, "Company name is required"),
  companySlug: z.string().min(1, "Slug is required"),
});

export const insertEmployeeSchema = z.object({
  userId: z.any().optional(), // Mongo ObjectId
  companyId: z.any().optional(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  departmentId: z.any().optional(),
  department: z.string().optional(), // Legacy field
  designation: z.string().min(1, "Designation is required"),
  dateJoined: z.string(), // Date as ISO string
  profilePicture: z.string().optional(),
  currentStatus: z.enum(["online", "away", "busy", "offline", "meeting"]).default("offline"),
  lastActive: z.string().optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
});

export const insertAttendanceSchema = z.object({
  employeeId: z.any(), // Mongo ObjectId
  companyId: z.any().optional(),
  date: z.string(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  workLocation: z.enum(["office", "remote"]).default("office"),
  status: z.enum(["present", "absent", "late", "half_day"]),
});

export const insertLeaveRequestSchema = z.object({
  employeeId: z.any(), // Mongo ObjectId
  companyId: z.any().optional(),
  type: z.enum(["sick", "casual", "vacation", "work_from_home"]),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(1, "Reason is required"),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  managerComment: z.string().optional(),
});

export const leaveBalanceSchema = z.object({
  employeeId: z.any(),
  companyId: z.any().optional(),
  sick: z.number().default(10),
  casual: z.number().default(12),
  vacation: z.number().default(15),
  year: z.number(),
});

export const employeeDocumentSchema = z.object({
  employeeId: z.any(),
  companyId: z.any().optional(),
  name: z.string().min(1, "Document name is required"),
  type: z.enum(["contract", "id_proof", "certification", "other"]),
  url: z.string().url("Invalid document URL"),
  uploadedAt: z.string(),
});

export const insertPerformanceReviewSchema = z.object({
  employeeId: z.any(),
  companyId: z.any().optional(),
  reviewerId: z.any().optional(),
  type: z.enum(["manager", "self"]).default("manager"),
  period: z.string(),
  metrics: z.object({
    productivity: z.number().min(1).max(5),
    communication: z.number().min(1).max(5),
    teamwork: z.number().min(1).max(5),
    reliability: z.number().min(1).max(5),
  }),
  feedback: z.string().min(1, "Feedback is required"),
  goals: z.string().optional(),
  reviewDate: z.string(),
  status: z.enum(["draft", "submitted", "finalized"]).default("submitted"),
});

export const insertNotificationSchema = z.object({
  recipientId: z.any(),
  companyId: z.any().optional(),
  title: z.string(),
  message: z.string(),
  type: z.enum(["info", "success", "warning", "error"]).default("info"),
  isRead: z.boolean().default(false),
  link: z.string().optional(),
  createdAt: z.string(),
});

export const insertNoticeSchema = z.object({
  companyId: z.any().optional(),
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  targetType: z.enum(["global", "individual", "department"]).default("global"),
  targetIds: z.array(z.any()).default([]),
  createdBy: z.any().optional(),
  createdAt: z.string().optional(),
});

export const insertProjectSchema = z.object({
  companyId: z.any().optional(),
  departmentId: z.any().optional(),
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
  status: z.enum(["planning", "active", "on_hold", "completed", "cancelled"]).default("planning"),
  startDate: z.string(),
  endDate: z.string().optional(),
  managerId: z.any().optional(),
  teamMembers: z.array(z.any()).default([]),
  attachments: z.array(z.string()).default([]),
});

export const insertTaskSchema = z.object({
  projectId: z.any(),
  companyId: z.any().optional(),
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]).default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assignedTo: z.any().optional(),
  dueDate: z.string().optional(),
  attachments: z.array(z.string()).default([]),
  comments: z.array(z.object({
    userId: z.any(),
    text: z.string(),
    createdAt: z.string(),
  })).default([]),
});

export const insertResourceAllocationSchema = z.object({
  companyId: z.any().optional(),
  projectId: z.any(),
  employeeId: z.any(),
  hoursAllocated: z.number().min(0),
  percentage: z.number().min(0).max(100),
  startDate: z.string(),
  endDate: z.string().optional(),
});

export const insertJobSchema = z.object({
  companyId: z.any().optional(),
  title: z.string().min(1, "Job title is required"),
  description: z.string().min(1, "Job description is required"),
  departmentId: z.any().optional(),
  location: z.string().optional(),
  type: z.enum(["full-time", "part-time", "contract", "remote"]).default("full-time"),
  status: z.enum(["open", "closed"]).default("open"),
  salaryRange: z.string().optional(),
});

export const insertApplicantSchema = z.object({
  companyId: z.any().optional(),
  jobId: z.any(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  resumeUrl: z.string().optional(),
  status: z.enum(["applied", "screening", "interview", "offered", "rejected", "hired"]).default("applied"),
  appliedDate: z.string().optional(),
  notes: z.string().optional(),
});

export const insertSalaryStructureSchema = z.object({
  companyId: z.any().optional(),
  employeeId: z.any(),
  baseSalary: z.number().min(0, "Base salary must be positive"),
  currency: z.string().default("USD"),
  allowances: z.array(z.object({
    name: z.string(),
    amount: z.number(),
  })).default([]),
  deductions: z.array(z.object({
    name: z.string(),
    amount: z.number(),
  })).default([]),
});

export const insertPayslipSchema = z.object({
  companyId: z.any().optional(),
  employeeId: z.any(),
  month: z.number().min(1).max(12),
  year: z.number(),
  earnings: z.array(z.object({
    name: z.string(),
    amount: z.number(),
  })).default([]),
  deductions: z.array(z.object({
    name: z.string(),
    amount: z.number(),
  })).default([]),
  netAmount: z.number(),
  status: z.enum(["draft", "published", "paid"]).default("draft"),
  generatedAt: z.string().optional(),
});

// Mocking Drizzle Table objects loosely
export const users = {};
export const employees = {};
export const attendance = {};
export const leaveRequests = {};
export const performanceReviews = {};
export const leaveBalances = {};
export const employeeDocuments = {};
export const companies = {};
export const roles = {};
export const departments = {};
export const notifications = {};
export const notices = {};
export const projects = {};
export const tasks = {};
export const resourceAllocations = {};
export const jobs = {};
export const applicants = {};
export const salaryStructures = {};
export const payslips = {};


// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;
export type User = InsertUser & { _id: string; createdAt: Date };

export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = InsertEmployee & { _id: string };

export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = InsertAttendance & { _id: string };

export type InsertLeaveRequest = z.infer<typeof insertLeaveRequestSchema>;
export type LeaveRequest = InsertLeaveRequest & { _id: string; createdAt: Date };

export type LeaveBalance = z.infer<typeof leaveBalanceSchema> & { _id: string };

export type EmployeeDocument = z.infer<typeof employeeDocumentSchema> & { _id: string };

export type InsertPerformanceReview = z.infer<typeof insertPerformanceReviewSchema>;
export type PerformanceReview = InsertPerformanceReview & { _id: string; createdAt: Date };

export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = InsertCompany & { _id: string };

export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = InsertRole & { _id: string };

export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type Department = InsertDepartment & { _id: string };

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = InsertNotification & { _id: string };

export type InsertNotice = z.infer<typeof insertNoticeSchema>;
export type Notice = InsertNotice & { _id: string };

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = InsertProject & { _id: string; createdAt: Date };

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = InsertTask & { _id: string; createdAt: Date; updatedAt: Date };

export type InsertResourceAllocation = z.infer<typeof insertResourceAllocationSchema>;
export type ResourceAllocation = InsertResourceAllocation & { _id: string };

export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = InsertJob & { _id: string; createdAt: Date };

export type InsertApplicant = z.infer<typeof insertApplicantSchema>;
export type Applicant = InsertApplicant & { _id: string; createdAt: Date };

export type InsertSalaryStructure = z.infer<typeof insertSalaryStructureSchema>;
export type SalaryStructure = InsertSalaryStructure & { _id: string };

export type InsertPayslip = z.infer<typeof insertPayslipSchema>;
export type Payslip = InsertPayslip & { _id: string };
