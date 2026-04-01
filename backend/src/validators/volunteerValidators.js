import { body } from "express-validator";

export const registerRules = [
  body("eventName").trim().isLength({ min: 3 }).withMessage("Event name required"),
  body("skills").optional().trim(),
  body("availability").optional().trim(),
  body("profile").optional().trim(),
];

export const roleRules = [
  body("assignedRole").trim().isLength({ min: 2 }).withMessage("Role required"),
];
