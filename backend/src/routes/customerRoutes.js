import express from "express";

import {
  registerCustomer,
  createCustomer,
  getCustomers,
  getCustomerById,
  getMyCustomerProfile,
  updateMyCustomerProfile,
  getMyAssignedCustomers,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";

import {
  protect,
  adminOnly,
  customerOnly,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER SELF REGISTRATION
router.post("/register", registerCustomer);

// CUSTOMER - OWN PROFILE
router.get("/my-profile", protect, customerOnly, getMyCustomerProfile);

// CUSTOMER - UPDATE OWN PROFILE (uses JWT req.user.id only)
router.put("/my-profile", protect, customerOnly, updateMyCustomerProfile);

// EMPLOYEE - ASSIGNED CUSTOMERS
router.get("/my-assigned", protect, (req, res, next) => {
  if (req.user.role !== "employee") {
    return res.status(403).json({
      message: "Access denied. Employee only.",
    });
  }
  next();
}, getMyAssignedCustomers);

// ADMIN - CREATE CUSTOMER
router.post("/", protect, adminOnly, createCustomer);

// ADMIN - GET ALL CUSTOMERS
router.get("/", protect, adminOnly, getCustomers);

// ADMIN / EMPLOYEE - GET CUSTOMER BY ID
router.get("/:id", protect, getCustomerById);

// ADMIN / ASSIGNED EMPLOYEE - UPDATE CUSTOMER
router.put("/:id", protect, updateCustomer);

// ADMIN / ASSIGNED EMPLOYEE - DELETE CUSTOMER
router.delete("/:id", protect, deleteCustomer);

export default router;