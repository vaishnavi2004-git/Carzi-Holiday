import { Router } from "express";
import {
  patchHolidayPackageRates,
  readAdminProfile,
  readHolidayPackage,
  readHolidayPackages,
} from "../controllers/admin.controller.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.js";

const router = Router();

router.use(verifyAdmin);

router.get("/me", readAdminProfile);
router.get("/holiday-packages", readHolidayPackages);
router.get("/holiday-packages/:state/:packageId", readHolidayPackage);
router.patch("/holiday-packages/:state/:packageId/rates", patchHolidayPackageRates);

export default router;
