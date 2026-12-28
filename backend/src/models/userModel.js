import db from "../config/db.js";

// Find user by email
export const findUserByEmail = async (email) => {
  const [rows] = await db.execute(
    "SELECT * FROM CRM WHERE Email = ?",
    [email]
  );

  return rows[0];
};

// Create new user
export const createUser = async (
  name,
  email,
  password,
  role = "employee"
) => {
  const [result] = await db.execute(
    `INSERT INTO CRM (Name, Email, Password, Role)
     VALUES (?, ?, ?, ?)`,
    [name, email, password, role]
  );

  return result.insertId;
};

// Find user by ID
export const findUserById = async (id) => {
  const [rows] = await db.execute(
    "SELECT id, Name, Email, Role FROM CRM WHERE id = ?",
    [id]
  );

  return rows[0];
};

// Check if another user already uses this email
export const findOtherUserByEmail = async (email, excludeUserId, conn = db) => {
  const [rows] = await conn.execute(
    "SELECT id FROM CRM WHERE LOWER(Email) = ? AND id <> ? LIMIT 1",
    [email, excludeUserId]
  );

  return rows[0];
};

// Update only Name and Email for the authenticated user (never Role or Password)
export const updateUserProfileModel = async (
  userId,
  { name, email },
  conn = db
) => {
  const [result] = await conn.execute(
    "UPDATE CRM SET Name = ?, Email = ? WHERE id = ?",
    [name, email, userId]
  );

  return result.affectedRows;
};