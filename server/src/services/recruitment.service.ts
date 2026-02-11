import { JobModel } from "../models/job.model";
import { ApplicantModel } from "../models/applicant.model";
import { EmployeeModel } from "../models/employee.model";
import { UserModel } from "../models/user.model";
import { AppError } from "../middleware/error.middleware";
import mongoose from "mongoose";

export class RecruitmentService {
  static async getJobs(companyId: string, filters: any = {}) {
    return await JobModel.find({ ...filters, companyId }).populate("departmentId");
  }

  static async createJob(companyId: string, data: any) {
    return await JobModel.create({ ...data, companyId });
  }

  static async updateJob(id: string, companyId: string, data: any) {
    const job = await JobModel.findOneAndUpdate({ _id: id, companyId }, data, { new: true });
    if (!job) throw new AppError("Job not found", 404);
    return job;
  }

  static async getApplicants(companyId: string, jobId?: string) {
    const filter: any = { companyId };
    if (jobId) filter.jobId = jobId;
    return await ApplicantModel.find(filter).populate("jobId");
  }

  static async createApplicant(companyId: string, data: any) {
    return await ApplicantModel.create({ ...data, companyId });
  }

  static async updateApplicantStatus(id: string, companyId: string, status: string) {
    const applicant = await ApplicantModel.findOneAndUpdate(
      { _id: id, companyId },
      { status },
      { new: true }
    );
    if (!applicant) throw new AppError("Applicant not found", 404);

    // If status is "hired", we could trigger employee creation logic here or separately
    return applicant;
  }

  static async hireApplicant(applicantId: string, companyId: string, employeeData: any) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const applicant = await ApplicantModel.findOne({ _id: applicantId, companyId }).session(session);
      if (!applicant) throw new AppError("Applicant not found", 404);

      // 1. Create User
      const user = await UserModel.create([{
        username: applicant.email.split('@')[0],
        password: "DefaultPassword123!", // Should be handled securely in production
        role: "employee",
        companyId
      }], { session });

      // 2. Create Employee
      const employee = await EmployeeModel.create([{
        ...employeeData,
        userId: user[0]._id,
        companyId,
        firstName: applicant.firstName,
        lastName: applicant.lastName,
        email: applicant.email,
        dateJoined: new Date().toISOString()
      }], { session });

      // 3. Update Applicant Status
      applicant.status = "hired";
      await applicant.save({ session });

      await session.commitTransaction();
      return { user: user[0], employee: employee[0] };
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  }
}
