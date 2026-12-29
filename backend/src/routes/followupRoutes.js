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
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN & EMPLOYEE - CREATE FOLLOW-UP
router.post("/", protect, createFollowup);

// GET FOLLOW-UPS
router.get("/", protect, getFollowups);

// GET FOLLOW-UP BY ID
router.get("/:id", protect, getFollowupById);

// UPDATE FOLLOW-UP
router.put("/:id", protect, updateFollowup);

// DELETE FOLLOW-UP
router.delete("/:id", protect, deleteFollowup);

export default router;