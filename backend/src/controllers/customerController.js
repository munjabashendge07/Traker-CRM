import bcrypt from "bcryptjs";
import db from "../config/db.js";

import {
  createCustomerModel,
  getAllCustomersModel,
  getCustomerByIdModel,
  getCustomerByUserIdModel,
  findOtherCustomerByEmailModel,
  updateOwnCustomerProfileModel,
  getAssignedCustomersModel,
  updateCustomerModel,
  deleteCustomerModel,
} from "../models/customerModel.js";

import {
  findUserByEmail,
  createUser,
  findOtherUserByEmail,
  updateUserProfileModel,
} from "../models/userModel.js";

// =====================================
// CUSTOMER SELF REGISTRATION
// =====================================
export const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userId = await createUser(
      name,
      normalizedEmail,
      hashedPassword,
      "customer"
    );

    const customerId = await createCustomerModel({
      userId,
      name,
      email: normalizedEmail,
      phone,
      status: "Active",
    });

    return res.status(201).json({
      message: "Customer registered successfully",
      user: {
        id: userId,
        name,
        email: normalizedEmail,
        role: "customer",
      },
      customer: {
        id: customerId,
        userId,
        name,
        email: normalizedEmail,
        phone,
      },
    });
  } catch (error) {
    console.error("Customer Registration Error:", error);

    return res.status(500).json({
      message: "Customer registration failed",
      error: error.message,
    });
  }
};


// =====================================
// ADMIN - CREATE CUSTOMER
// =====================================
export const createCustomer = async (req, res) => {
  try {
    const customerId = await createCustomerModel(req.body);

    return res.status(201).json({
      message: "Customer created successfully",
      customerId,
    });
  } catch (error) {
    console.error("Create Customer Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// ADMIN - GET ALL CUSTOMERS
// =====================================
export const getCustomers = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const customers = await getAllCustomersModel();

    return res.status(200).json({
      message: "Customers fetched successfully",
      total: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get Customers Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// ADMIN / ASSIGNED EMPLOYEE - GET CUSTOMER BY ID
// =====================================
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await getCustomerByIdModel(id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    if (req.user.role === "employee") {
      if (Number(customer.assignedTo) !== Number(req.user.id)) {
        return res.status(403).json({
          message: "Access denied. This customer is not assigned to you.",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    return res.status(200).json({
      message: "Customer fetched successfully",
      customer,
    });
  } catch (error) {
    console.error("Get Customer Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// CUSTOMER - GET OWN PROFILE
// =====================================
export const getMyCustomerProfile = async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Access denied. Customer only.",
      });
    }

    const userId = req.user.id;

    const customer = await getCustomerByUserIdModel(userId);

    if (!customer) {
      return res.status(404).json({
        message: "Customer profile not found",
      });
    }

    return res.status(200).json({
      message: "Customer profile fetched successfully",
      customer,
    });
  } catch (error) {
    console.error("Get My Customer Profile Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// CUSTOMER - UPDATE OWN PROFILE (JWT ONLY)
// =====================================
export const updateMyCustomerProfile = async (req, res) => {
  let connection;

  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Access denied. Customer only.",
      });
    }

    const userId = req.user.id;
    const body = req.body || {};

    // Accept ONLY name, email, phone — ignore id, role, status, assignedTo, etc.
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!name || name.length < 2 || name.length > 100) {
      return res.status(400).json({
        message: "Please enter a valid full name (2 to 100 characters).",
      });
    }

    if (
      !email ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({
        message: "Please enter a valid phone number (10 to 15 digits).",
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    const existingCustomer = await getCustomerByUserIdModel(userId, connection);

    if (!existingCustomer) {
      await connection.rollback();
      return res.status(404).json({
        message: "Customer profile not found.",
      });
    }

    const duplicateInUsers = await findOtherUserByEmail(
      email,
      userId,
      connection
    );
    const duplicateInCustomers = await findOtherCustomerByEmailModel(
      email,
      existingCustomer.id,
      connection
    );

    if (duplicateInUsers || duplicateInCustomers) {
      await connection.rollback();
      return res.status(409).json({
        message: "This email address is already registered to another account.",
      });
    }

    const customerRows = await updateOwnCustomerProfileModel(
      userId,
      { name, email, phone },
      connection
    );

    const userRows = await updateUserProfileModel(
      userId,
      { name, email },
      connection
    );

    if (customerRows === 0 || userRows === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: "Unable to update profile. Account record not found.",
      });
    }

    await connection.commit();

    const updatedCustomer = await getCustomerByUserIdModel(userId);

    return res.status(200).json({
      message: "Profile updated successfully.",
      customer: updatedCustomer,
      user: {
        id: userId,
        name,
        email,
        role: req.user.role,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "This email address is already registered to another account.",
      });
    }

    console.error("Update My Customer Profile Error:", error);

    return res.status(500).json({
      message: "Could not update your profile. Please try again.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};


// =====================================
// EMPLOYEE - GET ASSIGNED CUSTOMERS
// =====================================
export const getMyAssignedCustomers = async (req, res) => {
  try {
    if (req.user.role !== "employee") {
      return res.status(403).json({
        message: "Access denied. Employee only.",
      });
    }

    const employeeId = req.user.id;

    const customers = await getAssignedCustomersModel(employeeId);

    return res.status(200).json({
      message: "Assigned customers fetched successfully",
      total: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get Assigned Customers Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// ADMIN / ASSIGNED EMPLOYEE - UPDATE CUSTOMER
// =====================================
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const existingCustomer = await getCustomerByIdModel(id);

    if (!existingCustomer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const role = req.user.role;

    if (role === "employee") {
      if (Number(existingCustomer.assignedTo) !== Number(req.user.id)) {
        return res.status(403).json({
          message: "Access denied. This customer is not assigned to you.",
        });
      }

      // Employee cannot change customer assignment
      const { assignedTo, ...employeeData } = req.body;

      await updateCustomerModel(id, employeeData);
    } else if (role === "admin") {
      await updateCustomerModel(id, req.body);
    } else {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    const updatedCustomer = await getCustomerByIdModel(id);

    return res.status(200).json({
      message: "Customer updated successfully",
      customer: updatedCustomer,
    });
  } catch (error) {
    console.error("Update Customer Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};


// =====================================
// ADMIN / ASSIGNED EMPLOYEE - DELETE CUSTOMER
// =====================================
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const existingCustomer = await getCustomerByIdModel(id);

    if (!existingCustomer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const role = req.user.role;

    if (role === "employee") {
      if (Number(existingCustomer.assignedTo) !== Number(req.user.id)) {
        return res.status(403).json({
          message: "Access denied. This customer is not assigned to you.",
        });
      }
    } else if (role !== "admin") {
      return res.status(403).json({
        message: "Access denied.",
      });
    }

    await deleteCustomerModel(id);

    return res.status(200).json({
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Delete Customer Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};