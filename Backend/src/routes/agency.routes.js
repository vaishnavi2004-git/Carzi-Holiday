import express from "express";
import * as agencyController from "../controllers/agency.controller.js";
import { verifyAuth } from "../middlewares/verifyAuth.js";

const router = express.Router();


/**
 * GET
 * /api/agency/packages?state=Maharashtra
 */
router.get(
  "/profile",
  verifyAuth,
  agencyController.getAgencyProfile
);
router.get(
  "/profile",
  verifyAuth,
  agencyController.getAgencyProfile
);
router.get(
  "/package-catalog",
  verifyAuth,
  agencyController.getPackageCatalog
);
router.get(
  "/packages",
  verifyAuth,
  agencyController.getAgencyPackages
);

/**
 * PUT
 * /api/agency/packages/:packageId
 */
router.put(
  "/packages/:packageId",
  verifyAuth,
  agencyController.saveAgencyPackage
);

/**
 * POST
 * /api/agency/packages/:packageId/submit
 */
router.post(
  "/packages/:packageId/submit",
  verifyAuth,
  agencyController.submitAgencyPackage
);

export default router;