import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { registerRules, roleRules } from "../validators/volunteerValidators.js";
import {
  listVolunteers, registerVolunteer, updateRole, removeVolunteer, aiRecommend
} from "../controllers/volunteerController.js";

const router = Router();

router.get("/", protect, listVolunteers);
router.post("/", protect, requireRole("volunteer"), registerRules, validate, registerVolunteer);

// admin actions
router.put("/:id/role", protect, requireRole("admin"), roleRules, validate, updateRole);
router.delete("/:id", protect, requireRole("admin"), removeVolunteer);
router.post("/:id/ai-recommend", protect, requireRole("admin"), aiRecommend);

export default router;
