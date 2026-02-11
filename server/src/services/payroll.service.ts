import { SalaryStructureModel } from "../models/salary-structure.model";
import { PayslipModel } from "../models/payslip.model";
import { AttendanceModel } from "../models/attendance.model";
import { AppError } from "../middleware/error.middleware";

export class PayrollService {
  static async getSalaryStructure(employeeId: string, companyId: string) {
    return await SalaryStructureModel.findOne({ employeeId, companyId });
  }

  static async updateSalaryStructure(employeeId: string, companyId: string, data: any) {
    return await SalaryStructureModel.findOneAndUpdate(
      { employeeId, companyId },
      { ...data, companyId, employeeId },
      { new: true, upsert: true }
    );
  }

  static async generatePayslip(employeeId: string, companyId: string, month: number, year: number) {
    const structure = await SalaryStructureModel.findOne({ employeeId, companyId });
    if (!structure) throw new AppError("Salary structure not defined for this employee", 400);

    // Calculate deductions based on attendance
    // For simplicity, let's say each 'absent' day deducts (baseSalary / 30)
    const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const absences = await AttendanceModel.countDocuments({
      employeeId,
      companyId,
      date: { $gte: startDate, $lte: endDate },
      status: "absent"
    });

    const perDaySalary = structure.baseSalary / 30;
    const attendanceDeduction = absences * perDaySalary;

    const totalAllowances = structure.allowances.reduce((acc, curr) => acc + curr.amount, 0);
    const totalDeductions = structure.deductions.reduce((acc, curr) => acc + curr.amount, 0) + attendanceDeduction;

    const netAmount = structure.baseSalary + totalAllowances - totalDeductions;

    const earnings = [
      { name: "Base Salary", amount: structure.baseSalary },
      ...structure.allowances
    ];

    const allDeductions = [
      ...structure.deductions
    ];
    if (attendanceDeduction > 0) {
      allDeductions.push({ name: "Attendance Penalty", amount: Math.round(attendanceDeduction) });
    }

    return await PayslipModel.create({
      companyId,
      employeeId,
      month,
      year,
      earnings,
      deductions: allDeductions,
      netAmount: Math.round(netAmount),
      status: "draft"
    });
  }

  static async getPayslips(employeeId: string, companyId: string) {
    return await PayslipModel.find({ employeeId, companyId }).sort({ year: -1, month: -1 });
  }

  static async getAllPayslips(companyId: string, month: number, year: number) {
    return await PayslipModel.find({ companyId, month, year }).populate("employeeId");
  }
}
