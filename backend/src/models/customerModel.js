import db from "../config/db.js";

// =====================================
// CREATE CUSTOMER
// =====================================
export const createCustomerModel = async (customer) => {
  const {
    userId,
    leadId,
    name,
    email,
    phone,
    company,
    city,
    address,
    status,
    assignedTo,
    notes,
  } = customer;

  const [result] = await db.execute(
    `INSERT INTO customers
    (userId, leadId, name, email, phone, company, city, address, status, assignedTo, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId || null,
      leadId || null,
      name,
      email || null,
      phone,
      company || null,
      city || null,
      address || null,
      status || "Active",
      assignedTo || null,
      notes || null,
    ]
  );

  return result.insertId;
};


// =====================================
// GET ALL CUSTOMERS - ADMIN
// =====================================
export const getAllCustomersModel = async () => {
  const [rows] = await db.execute(
    `SELECT c.*,
    u.Name AS assignedToName,
    u.Email AS assignedToEmail
    FROM customers c
    LEFT JOIN CRM u ON c.assignedTo = u.id
    ORDER BY c.id DESC`
  );

  return rows;
};


// =====================================
// GET CUSTOMER BY ID
// =====================================
export const getCustomerByIdModel = async (id) => {
  const [rows] = await db.execute(
    `SELECT c.*,
    u.Name AS assignedToName,
    u.Email AS assignedToEmail
    FROM customers c
    LEFT JOIN CRM u ON c.assignedTo = u.id
    WHERE c.id = ?`,
    [id]
  );

  return rows[0];
};


// =====================================
// GET CUSTOMER BY USER ID
// =====================================
export const getCustomerByUserIdModel = async (userId, conn = db) => {
  const [rows] = await conn.execute(
    `SELECT *
    FROM customers
    WHERE userId = ?`,
    [userId]
  );

  return rows[0];
};

// =====================================
// CHECK DUPLICATE CUSTOMER EMAIL
// =====================================
export const findOtherCustomerByEmailModel = async (
  email,
  excludeCustomerId,
  conn = db
) => {
  const [rows] = await conn.execute(
    `SELECT id
    FROM customers
    WHERE LOWER(email) = ? AND id <> ?
    LIMIT 1`,
    [email, excludeCustomerId]
  );

  return rows[0];
};

// =====================================
// UPDATE ONLY OWN CUSTOMER PROFILE FIELDS
// =====================================
export const updateOwnCustomerProfileModel = async (
  userId,
  { name, email, phone },
  conn = db
) => {
  const [result] = await conn.execute(
    `UPDATE customers
    SET name = ?, email = ?, phone = ?
    WHERE userId = ?`,
    [name, email, phone, userId]
  );

  return result.affectedRows;
};


// =====================================
// GET EMPLOYEE ASSIGNED CUSTOMERS
// =====================================
export const getAssignedCustomersModel = async (employeeId) => {
  const [rows] = await db.execute(
    `SELECT c.*,
    u.Name AS assignedToName,
    u.Email AS assignedToEmail
    FROM customers c
    LEFT JOIN CRM u ON c.assignedTo = u.id
    WHERE c.assignedTo = ?
    ORDER BY c.id DESC`,
    [employeeId]
  );

  return rows;
};


// =====================================
// UPDATE CUSTOMER
// =====================================
export const updateCustomerModel = async (id, data) => {
  const allowedFields = [
    "name",
    "email",
    "phone",
    "company",
    "city",
    "address",
    "status",
    "assignedTo",
    "notes",
  ];

  const fields = [];
  const values = [];

  for (const key of allowedFields) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) {
    return getCustomerByIdModel(id);
  }

  values.push(id);

  await db.execute(
    `UPDATE customers
    SET ${fields.join(", ")}
    WHERE id = ?`,
    values
  );

  return getCustomerByIdModel(id);
};


// =====================================
// DELETE CUSTOMER
// =====================================
export const deleteCustomerModel = async (id) => {
  const [result] = await db.execute(
    "DELETE FROM customers WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};


// =====================================
// CREATE CUSTOMER FROM CONVERTED LEAD
// =====================================
export const createCustomerFromLeadModel = async (leadId) => {
  const [result] = await db.execute(
    `INSERT IGNORE INTO customers
    (leadid, name, email, phone, company, city, status, assignedTo, notes)
    SELECT
      id, name, email, phone, company, city, 'Active', assignedTo, notes
    FROM leads
    WHERE id = ?`,
    [leadId]
  );

  return result.insertId;
};