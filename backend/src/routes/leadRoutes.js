import express from "express";

import {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "../controllers/leadController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE LEAD - ADMIN ONLY
router.post("/", protect, adminOnly, createLead);

// GET LEADS - ADMIN + EMPLOYEE
router.get("/", protect, getLeads);

// GET SINGLE LEAD - ADMIN + ASSIGNED EMPLOYEE
router.get("/:id", protect, getLeadById);

// UPDATE LEAD - ADMIN + ASSIGNED EMPLOYEE
router.put("/:id", protect, updateLead);

// DELETE LEAD - ADMIN + ASSIGNED EMPLOYEE
router.delete("/:id", protect, deleteLead);

export default router;