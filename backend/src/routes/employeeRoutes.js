import express from "express";

import {
  getEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL EMPLOYEES
router.get("/", protect, getEmployees);

// ADD EMPLOYEE
router.post("/", protect, adminOnly, addEmployee);

// UPDATE EMPLOYEE
router.put("/:id", protect, adminOnly, updateEmployee);

// DELETE EMPLOYEE
router.delete("/:id", protect, adminOnly, deleteEmployee);

export default router;