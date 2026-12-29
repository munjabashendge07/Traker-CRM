import db from "../config/db.js";

// CHECK CUSTOMER ASSIGNMENT
export const getCustomerAssignmentModel = async (customerId) => {
  const [rows] = await db.execute(
    `SELECT id, assignedTo
     FROM customers
     WHERE id = ?`,
    [customerId]
  );

  return rows[0] || null;
};

// CREATE FOLLOW-UP
export const createFollowupModel = async (followup) => {
  const {
    leadId,
    customerId,
    followupType,
    followupDate,
    followupTime,
    notes,
    status,
    assignedTo,
  } = followup;

  const [result] = await db.execute(
    `INSERT INTO followups
    (leadId, customerId, followupType, followupDate,
     followupTime, notes, status, assignedTo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      leadId || null,
      customerId || null,
      followupType || "Call",
      followupDate,
      followupTime || null,
      notes || null,
      status || "Pending",
      assignedTo || null,
    ]
  );

  return result.insertId;
};

// GET ALL FOLLOW-UPS (ADMIN)
export const getAllFollowupsModel = async () => {
  const [rows] = await db.execute(
    `SELECT f.*,
      c.name AS customerName,
      l.name AS leadName,
      u.name AS assignedToName
    FROM followups f
    LEFT JOIN customers c ON f.customerId = c.id
    LEFT JOIN leads l ON f.leadId = l.id
    LEFT JOIN CRM u ON f.assignedTo = u.id
    ORDER BY f.id DESC`
  );

  return rows;
};

// GET EMPLOYEE ASSIGNED FOLLOW-UPS
export const getAssignedFollowupsModel = async (employeeId) => {
  const [rows] = await db.execute(
    `SELECT f.*,
      c.name AS customerName,
      l.name AS leadName,
      u.name AS assignedToName
    FROM followups f
    LEFT JOIN customers c ON f.customerId = c.id
    LEFT JOIN leads l ON f.leadId = l.id
    LEFT JOIN CRM u ON f.assignedTo = u.id
    WHERE f.assignedTo = ?
    ORDER BY f.id DESC`,
    [employeeId]
  );

  return rows;
};

// GET FOLLOW-UP BY ID
export const getFollowupByIdModel = async (id) => {
  const [rows] = await db.execute(
    `SELECT f.*,
      c.name AS customerName,
      l.name AS leadName,
      u.name AS assignedToName
    FROM followups f
    LEFT JOIN customers c ON f.customerId = c.id
    LEFT JOIN leads l ON f.leadId = l.id
    LEFT JOIN CRM u ON f.assignedTo = u.id
    WHERE f.id = ?`,
    [id]
  );

  return rows[0] || null;
};

// GET EMPLOYEE FOLLOW-UP BY ID
export const getAssignedFollowupByIdModel = async (id, employeeId) => {
  const [rows] = await db.execute(
    `SELECT f.*,
      c.name AS customerName,
      l.name AS leadName,
      u.name AS assignedToName
    FROM followups f
    LEFT JOIN customers c ON f.customerId = c.id
    LEFT JOIN leads l ON f.leadId = l.id
    LEFT JOIN CRM u ON f.assignedTo = u.id
    WHERE f.id = ? AND f.assignedTo = ?`,
    [id, employeeId]
  );

  return rows[0] || null;
};

// UPDATE FOLLOW-UP
export const updateFollowupModel = async (id, data) => {
  const allowedFields = [
    "leadId",
    "customerId",
    "followupType",
    "followupDate",
    "followupTime",
    "notes",
    "status",
    "assignedTo",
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
    return getFollowupByIdModel(id);
  }

  values.push(id);

  await db.execute(
    `UPDATE followups
     SET ${fields.join(", ")}
     WHERE id = ?`,
    values
  );

  return getFollowupByIdModel(id);
};

// DELETE FOLLOW-UP
export const deleteFollowupModel = async (id) => {
  const [result] = await db.execute(
    `DELETE FROM followups WHERE id = ?`,
    [id]
  );

  return result.affectedRows;
}; 