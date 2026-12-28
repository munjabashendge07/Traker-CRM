import db from "../config/db.js";

// CREATE LEAD
export const createLeadModel = async (lead) => {
  const {
    name,
    email,
    phone,
    company,
    city,
    source,
    notes,
    assignedTo,
  } = lead;

  const [result] = await db.execute(
    `INSERT INTO leads
    (name, email, phone, company, city, source, notes, assignedTo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      email || null,
      phone,
      company || null,
      city || null,
      source || "Other",
      notes || null,
      assignedTo || null,
    ]
  );

  return result.insertId;
};

// GET ALL LEADS
export const getAllLeadsModel = async () => {
  const [rows] = await db.execute(
    `SELECT l.*, c.Name AS assignedToName, c.Email AS assignedToEmail
     FROM leads l
     LEFT JOIN CRM c ON l.assignedTo = c.id
     ORDER BY l.id DESC`
  );

  return rows;
};

// GET ASSIGNED LEADS
export const getAssignedLeadsModel = async (employeeId) => {
  const [rows] = await db.execute(
    `SELECT l.*, c.Name AS assignedToName, c.Email AS assignedToEmail
     FROM leads l
     LEFT JOIN CRM c ON l.assignedTo = c.id
     WHERE l.assignedTo = ?
     ORDER BY l.id DESC`,
    [employeeId]
  );

  return rows;
};

// GET LEAD BY ID
export const getLeadByIdModel = async (id) => {
  const [rows] = await db.execute(
    `SELECT l.*, c.Name AS assignedToName, c.Email AS assignedToEmail
     FROM leads l
     LEFT JOIN CRM c ON l.assignedTo = c.id
     WHERE l.id = ?`,
    [id]
  );

  return rows[0];
};

// GET ASSIGNED LEAD BY ID
export const getAssignedLeadByIdModel = async (id, employeeId) => {
  const [rows] = await db.execute(
    `SELECT l.*, c.Name AS assignedToName, c.Email AS assignedToEmail
     FROM leads l
     LEFT JOIN CRM c ON l.assignedTo = c.id
     WHERE l.id = ? AND l.assignedTo = ?`,
    [id, employeeId]
  );

  return rows[0];
};

// UPDATE LEAD
export const updateLeadModel = async (id, data) => {
  const allowedFields = [
    "name",
    "email",
    "phone",
    "company",
    "city",
    "source",
    "status",
    "assignedTo",
    "notes",
  ];

  const fields = [];
  const values = [];

  for (const key of allowedFields) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(
        key === "assignedTo" && data[key] === ""
          ? null
          : data[key]
      );
    }
  }

  if (fields.length === 0) {
    return getLeadByIdModel(id);
  }

  values.push(id);

  await db.execute(
    `UPDATE leads SET ${fields.join(", ")} WHERE id = ?`,
    values
  );

  return getLeadByIdModel(id);
};

// DELETE LEAD
export const deleteLeadModel = async (id) => {
  const [result] = await db.execute(
    "DELETE FROM leads WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};

// CREATE CUSTOMER FROM CONVERTED LEAD
export const createCustomerFromLeadModel = async (leadId) => {
  const [result] = await db.execute(
    `INSERT IGNORE INTO customers
    (leadid, name, email, phone, company, city, status, assignedTo, notes)
    SELECT id, name, email, phone, company, city, 'Active', assignedTo, notes
    FROM leads
    WHERE id = ?`,
    [leadId]
  );

  return result.insertId;
};