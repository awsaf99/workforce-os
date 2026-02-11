import { EmployeeModel, IEmployeeModel } from "../models/employee.model";
import { UserModel } from "../models/user.model";
import { NotificationService } from "./notification.service";
import bcrypt from "bcryptjs";
import { AppError } from "../middleware/error.middleware";

export class EmployeeService {
  static async getAllEmployees(companyId: string) {
    return await EmployeeModel.find({ companyId }).populate("userId", "username role").populate("departmentId");
  }

  static async getEmployeeById(id: string, companyId: string) {
    const employee = await EmployeeModel.findOne({ _id: id, companyId }).populate("userId", "username role").populate("departmentId");
    if (!employee) throw new AppError("Employee not found", 404);
    return employee;
  }

  static async createEmployee(data: any) {
    const { firstName, lastName, email, username, ...rest } = data;
    
    // 1. Create User
    const tempPassword = Math.random().toString(36).slice(-8) + "!";
    const hashedPassword = await bcrypt.hash(tempPassword, 12);
    
    const user = await UserModel.create({
      username: username || email.split("@")[0],
      password: hashedPassword,
      role: "employee",
      companyId: data.companyId,
    });

    // 2. Create Employee
    const employee = await EmployeeModel.create({
      ...rest,
      userId: user._id,
      firstName,
      lastName,
      email,
      companyId: data.companyId,
    });

    // 3. Send Welcome Email
    await NotificationService.sendEmail(
      email,
      "Welcome to Workforce Pro",
      `
      <h1>Welcome, ${firstName}!</h1>
      <p>Your account has been created on Workforce Pro.</p>
      <p><strong>Username:</strong> ${user.username}</p>
      <p><strong>Temporary Password:</strong> ${tempPassword}</p>
      <p>Please log in and change your password in the Security settings.</p>
      <a href="${process.env.CLIENT_URL}/login">Login Here</a>
      `
    );

    return employee;
  }

  static async updateEmployee(id: string, companyId: string, data: any) {
    const employee = await EmployeeModel.findOneAndUpdate({ _id: id, companyId }, data, {
      new: true,
      runValidators: true,
    });
    if (!employee) throw new AppError("Employee not found", 404);
    return employee;
  }

  static async deleteEmployee(id: string, companyId: string) {
    const employee = await EmployeeModel.findOneAndDelete({ _id: id, companyId });
    if (!employee) throw new AppError("Employee not found", 404);
    return employee;
  }
}
