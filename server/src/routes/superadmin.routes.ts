import { Router } from "express";
import { SuperadminController } from "../controllers/superadmin.controller";
import { protect, authorize } from "../middleware/auth.middleware";

const router = Router();

router.use(protect);
// Custom check for isSuperAdmin
router.use((req: any, res, next) => {
  if (req.user.isSuperAdmin) {
    return next();
  }
  res.status(403).json({ message: "Super Admin access required" });
});

router.get("/stats", SuperadminController.getDashboardStats);
router.get("/companies", SuperadminController.listCompanies);
router.patch("/companies/:id/subscription", SuperadminController.updateCompanySubscription);
router.get("/users", SuperadminController.listUsers);

export default router;
