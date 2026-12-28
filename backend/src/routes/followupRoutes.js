import express from "express";

import {
  createFollowup,
  getFollowups,
  getFollowupById,
  updateFollowup,
  deleteFollowup,
} from "../controllers/followupController.js";

import {
  protect,
  adminOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE FOLLOW-UP - ADMIN ONLY
router.post("/", protect, adminOnly, createFollowup);

// GET FOLLOW-UPS - ADMIN & EMPLOYEE
router.get("/", protect, getFollowups);

// GET FOLLOW-UP BY ID - ADMIN & ASSIGNED EMPLOYEE
router.get("/:id", protect, getFollowupById);

// UPDATE FOLLOW-UP - ADMIN & ASSIGNED EMPLOYEE
router.put("/:id", protect, updateFollowup);

// DELETE FOLLOW-UP - ADMIN & ASSIGNED EMPLOYEE
router.delete("/:id", protect, deleteFollowup);

export default router;