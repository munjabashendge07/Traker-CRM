import jwt from "jsonwebtoken";
import db from "../config/db.js";

// VERIFY JWT TOKEN AND GET USER
export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Not authorized. Token missing.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const [rows] = await db.execute(
      "SELECT id, name, email, role FROM CRM WHERE id = ?",
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    const user = rows[0];

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// ROLE-BASED AUTHORIZATION
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied. You do not have permission.",
      });
    }

    next();
  };
};

// ADMIN ONLY
export const adminOnly = allowRoles("admin");

// EMPLOYEE ONLY
export const employeeOnly = allowRoles("employee");

// CUSTOMER ONLY
export const customerOnly = allowRoles("customer");