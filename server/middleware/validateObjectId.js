import mongoose from "mongoose";

/**
 * Validates that req.params.id is a valid MongoDB ObjectId before hitting the controller.
 */
export function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid application ID format",
    });
  }
  next();
}
