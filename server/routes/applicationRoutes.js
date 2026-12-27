import { Router } from "express";
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationStats,
  getApplications,
  seedSampleApplications,
  updateApplication,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();

router.use(protect);

router.get("/stats", getApplicationStats);
router.post("/seed", seedSampleApplications);
router.route("/").get(getApplications).post(createApplication);

router
  .route("/:id")
  .all(validateObjectId)
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

router.patch("/:id/status", validateObjectId, updateApplicationStatus);

export default router;
