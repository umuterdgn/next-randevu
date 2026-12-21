import { Router } from "express";
import { generateCampaignController, generateImageController } from "../controllers/ai.controller.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole } from "../middleware/auth.js";
import { requireTenant } from "../middleware/tenant.js";
import { validate } from "../middleware/validate.js";
import { generateCampaignRules } from "../validators/ai.validators.js";

const router = Router();

// requireAuth is already applied at /api/ai mount in app.js
router.use(requireRole("admin", "staff", "business", "business_admin", "owner"), requireTenant);

router.post(
  "/campaign",
  validate(generateCampaignRules),
  asyncHandler(generateCampaignController)
);

router.post(
  "/campaigns",
  validate(generateCampaignRules),
  asyncHandler(generateCampaignController)
);

router.post(
  "/generate-image",
  asyncHandler(generateImageController)
);

export default router;
