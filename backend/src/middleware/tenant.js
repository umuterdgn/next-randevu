import { createError } from "../utils/appError.js";
import { Business } from "../models/Business.js";
import { asyncHandler } from "./asyncHandler.js";

export const requireTenant = asyncHandler(async (req, _res, next) => {
  if (!req.user?.business_id) {
    return next(createError("business_id missing in token", 400));
  }

  // Check if business_id is 'pending' (SSO user without business)
  if (req.user.business_id === "pending") {
    const error = createError("İşletme bulunamadı. Lütfen işletmenizi oluşturun.", 403);
    error.require_apply = true;
    return next(error);
  }

  let effectiveBusinessId = req.user.business_id;

  // Support Enterprise multi-branch switching via x-branch-id header (verified ownership)
  const requestedBranchId = req.headers["x-branch-id"];
  if (requestedBranchId && requestedBranchId !== req.user.business_id) {
    const parentBusiness = await Business.findOne({ business_id: req.user.business_id }).select("_id plan").lean();
    if (parentBusiness && parentBusiness.plan === "enterprise") {
      const branch = await Business.findOne({
        business_id: requestedBranchId,
        parent_business_id: parentBusiness._id,
      }).select("business_id").lean();
      if (branch) {
        effectiveBusinessId = branch.business_id;
      }
    }
  }

  req.business_id = effectiveBusinessId;
  return next();
});
