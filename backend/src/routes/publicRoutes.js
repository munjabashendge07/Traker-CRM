import express from "express";
import { createLeadModel } from "../models/leadModel.js";

const router = express.Router();

const ALLOWED_ROLES = ["Sales Team", "Business Owner", "Agency"];
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipRequests = new Map();

const isRateLimited = (ip) => {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequests.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return false;
};

// Public Website Enquiry -> creates a Lead (no login required, create-only)
router.post("/enquiry", async (req, res) => {
  try {
    const clientIp =
      req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      "unknown";

    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        message: "Too many requests. Please try again later.",
      });
    }

    const body = req.body || {};

    // Honeypot check: silently accept without saving
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return res.status(200).json({
        message: "Thank you. Your enquiry has been received. Our team will contact you.",
      });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim() : "";
    const company = typeof body.company === "string" ? body.company.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    const phoneDigits = phone.replace(/\D/g, "");

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: "Please enter a valid name." });
    }

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({ message: "Please enter a valid phone number." });
    }

    if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ message: "Please select who you are." });
    }

    if (company.length > 100) {
      return res.status(400).json({ message: "Company name is too long." });
    }

    if (message.length < 5 || message.length > 1000) {
      return res.status(400).json({ message: "Please enter a valid message." });
    }

    const notes = `I am: ${role}. Message: ${message}`;

    await createLeadModel({
      name,
      email: email || null,
      phone,
      company: company || null,
      city: null,
      source: "Website",
      notes,
    });

    return res.status(201).json({
      message: "Thank you. Your enquiry has been received. Our team will contact you.",
    });
  } catch {
    return res.status(500).json({
      message: "Could not send your enquiry. Please try again.",
    });
  }
});

export default router;
