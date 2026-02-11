import { Request, Response, NextFunction } from "express";
import { RecruitmentService } from "../services/recruitment.service";

export class RecruitmentController {
  static async listJobs(req: any, res: Response, next: NextFunction) {
    try {
      const jobs = await RecruitmentService.getJobs(req.user.companyId);
      res.json({ status: "success", data: { jobs } });
    } catch (err) {
      next(err);
    }
  }

  static async createJob(req: any, res: Response, next: NextFunction) {
    try {
      const job = await RecruitmentService.createJob(req.user.companyId, req.body);
      res.status(201).json({ status: "success", data: { job } });
    } catch (err) {
      next(err);
    }
  }

  static async listApplicants(req: any, res: Response, next: NextFunction) {
    try {
      const { jobId } = req.query;
      const applicants = await RecruitmentService.getApplicants(req.user.companyId, jobId);
      res.json({ status: "success", data: { applicants } });
    } catch (err) {
      next(err);
    }
  }

  static async updateApplicant(req: any, res: Response, next: NextFunction) {
    try {
      const applicant = await RecruitmentService.updateApplicantStatus(req.params.id, req.user.companyId, req.body.status);
      res.json({ status: "success", data: { applicant } });
    } catch (err) {
      next(err);
    }
  }

  static async hire(req: any, res: Response, next: NextFunction) {
    try {
      const result = await RecruitmentService.hireApplicant(req.params.id, req.user.companyId, req.body);
      res.json({ status: "success", data: result });
    } catch (err) {
      next(err);
    }
  }
}
