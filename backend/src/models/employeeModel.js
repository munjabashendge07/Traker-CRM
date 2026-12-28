import db from "../config/db.js";

// GET ALL EMPLOYEES
export const getAllEmployeesModel = async () => {
  const [rows] = await db.execute(
    `SELECT id, name, email, role, created_at
     FROM crm
     WHERE role = 'employee'
     ORDER BY id DESC`
  );

  return rows;
};

// CREATE EMPLOYEE
export const createEmployeeModel = async (employeeData) => {
  const { name, email, password } = employeeData;

  const [result] = await db.execute(
    `INSERT INTO crm (name, email, password, role)
     VALUES (?, ?, ?, 'employee')`,
    [name, email, password]
  );

  return result.insertId;
};

// UPDATE EMPLOYEE
export const updateEmployeeModel = async (id, employeeData) => {
  const { name, email } = employeeData;

  const [result] = await db.execute(
    `UPDATE crm
     SET name = ?, email = ?
     WHERE id = ? AND role = 'employee'`,
    [name, email, id]
  );

  return result;
};

// DELETE EMPLOYEE
export const deleteEmployeeModel = async (id) => {
  const [result] = await db.execute(
    `DELETE FROM crm
     WHERE id = ? AND role = 'employee'`,
    [id]
  );

  return result;
};