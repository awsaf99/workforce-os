import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { UserModel } from "./models/user.model";
import { EmployeeModel } from "./models/employee.model";
import { LeaveBalanceModel } from "./models/leave-balance.model";
import { CompanyModel } from "./models/company.model";
import { RoleModel } from "./models/role.model";
import { DepartmentModel } from "./models/department.model";
import connectDB from "./config/db";

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    // Clear existing data
    await UserModel.deleteMany({});
    await EmployeeModel.deleteMany({});
    await LeaveBalanceModel.deleteMany({});
    await CompanyModel.deleteMany({});
    await RoleModel.deleteMany({});
    await DepartmentModel.deleteMany({});

    console.log("Cleared existing data");

    // Create Default Company
    const company = await CompanyModel.create({
      name: "Workforce Pro",
      slug: "workforce-pro",
      theme: { primaryColor: "#6366f1" },
      subscriptionStatus: "active"
    });

    // Create Default Roles
    const adminRole = await RoleModel.create({
      companyId: company._id,
      name: "Super Admin",
      permissions: ["attendance:view", "attendance:manage", "leave:request", "leave:view_all", "leave:approve", "employee:view", "employee:create", "employee:update", "employee:delete", "performance:self", "performance:manage", "stats:view", "company:update", "role:manage", "department:manage", "notice:manage", "project:view", "project:create", "project:update", "project:delete", "task:view", "task:create", "task:update", "task:delete"]
    });

    const hrRole = await RoleModel.create({
      companyId: company._id,
      name: "HR Manager",
      permissions: ["attendance:view", "leave:view_all", "leave:approve", "employee:view", "employee:create", "employee:update", "stats:view", "notice:manage", "project:view", "project:create", "project:update", "task:view", "task:create", "task:update"]
    });

    const empRole = await RoleModel.create({
      companyId: company._id,
      name: "Employee",
      permissions: ["attendance:view", "leave:request", "performance:self", "employee:view"]
    });

    // Create Departments
    const itDept = await DepartmentModel.create({
      companyId: company._id,
      name: "IT"
    });

    const hrDept = await DepartmentModel.create({
      companyId: company._id,
      name: "HR"
    });

    const engDept = await DepartmentModel.create({
      companyId: company._id,
      name: "Engineering"
    });

    const hashedPassword = await bcrypt.hash("password", 12);

    // Create Admin (Founder)
    const adminUser = await UserModel.create({
      username: "founder",
      password: hashedPassword,
      role: "admin",
      companyId: company._id,
      roleId: adminRole._id
    });

    // Create HR (Sarah)
    const hrUser = await UserModel.create({
      username: "sarah_hr",
      password: hashedPassword,
      role: "hr",
      companyId: company._id,
      roleId: hrRole._id
    });

    // Create Employee (Mike CTO)
    const employeeUser = await UserModel.create({
      username: "mike_cto",
      password: hashedPassword,
      role: "employee",
      companyId: company._id,
      roleId: empRole._id
    });

    console.log("Created demo users and roles");

    // Create Employee Details
    const employees = await EmployeeModel.create([
      {
        userId: adminUser._id,
        companyId: company._id,
        firstName: "Founder",
        lastName: "Admin",
        email: "founder@workforce.pro",
        departmentId: itDept._id,
        designation: "CEO",
        dateJoined: new Date().toISOString(),
      },
      {
        userId: hrUser._id,
        companyId: company._id,
        firstName: "Sarah",
        lastName: "HR",
        email: "sarah@workforce.pro",
        departmentId: hrDept._id,
        designation: "HR Manager",
        dateJoined: new Date().toISOString(),
      },
      {
        userId: employeeUser._id,
        companyId: company._id,
        firstName: "Mike",
        lastName: "CTO",
        email: "mike@workforce.pro",
        departmentId: engDept._id,
        designation: "CTO",
        dateJoined: new Date().toISOString(),
      },
    ] as any);

    // Seed Leave Balances
    for (const emp of (employees as any)) {
      await LeaveBalanceModel.create({
        employeeId: emp._id,
        companyId: company._id,
        year: new Date().getFullYear(),
        sick: 10,
        casual: 12,
        vacation: 15
      });
    }

    console.log("Created employee details and leave balances");
    console.log("Seeding completed successfully");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
};

seed();
