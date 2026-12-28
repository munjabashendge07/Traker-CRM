import express from "express";

import { getReportSummary } from "../controllers/reportController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET REPORT SUMMARY
router.get("/", protect, adminOnly, getReportSummary);

export default router;