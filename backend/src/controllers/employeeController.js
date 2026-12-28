import bcrypt from "bcryptjs";

import {
  getAllEmployeesModel,
  createEmployeeModel,
  updateEmployeeModel,
  deleteEmployeeModel,
} from "../models/employeeModel.js";

// GET ALL EMPLOYEES
export const getEmployees = async (req, res) => {
  try {
    const employees = await getAllEmployeesModel();

    res.status(200).json({
      message: "Employees fetched successfully",
      employees,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD EMPLOYEE
export const addEmployee = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employeeId = await createEmployeeModel({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Employee added successfully",
      employeeId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// UPDATE EMPLOYEE
export const updateEmployee = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const result = await updateEmployeeModel(
      req.params.id,
      { name, email }
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    res.status(200).json({
      message: "Employee updated successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// DELETE EMPLOYEE
export const deleteEmployee = async (req, res) => {
  try {
    const result = await deleteEmployeeModel(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    res.status(200).json({
      message: "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};