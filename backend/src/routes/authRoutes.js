import express from "express";

import {
  registerUser,
  loginUser,
  getProfile
} from "../controllers/authController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/profile", protect, getProfile);

router.get("/admin", protect, adminOnly, (req, res) => {
  res.status(200).json({
    message: "Welcome Admin! Access granted."
  });
});

export default router;