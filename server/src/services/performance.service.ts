import { PerformanceReviewModel } from "../models/performance.model";
import { AppError } from "../middleware/error.middleware";

export class PerformanceService {
  static async getReviews(filters: any, companyId: string) {
    return await PerformanceReviewModel.find({ ...filters, companyId })
      .populate("employeeId")
      .populate("reviewerId", "username");
  }

  static async createReview(data: any, companyId: string) {
    return await PerformanceReviewModel.create({ ...data, companyId });
  }

  static async updateReview(id: string, companyId: string, data: any) {
    const review = await PerformanceReviewModel.findOneAndUpdate({ _id: id, companyId }, data, {
      new: true,
      runValidators: true,
    });
    if (!review) throw new AppError("Review not found", 404);
    return review;
  }

  static async getPerformanceTrends(employeeId: string, companyId: string) {
    return await PerformanceReviewModel.find({ employeeId, companyId, status: "finalized" })
      .sort({ reviewDate: 1 })
      .select("reviewDate metrics period type");
  }
}
