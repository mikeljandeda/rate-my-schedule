import mysql from 'mysql2/promise';
import crypto from "crypto";
// Create a connection pool
const db = mysql.createPool({
  host: 'localhost',      // or '127.0.0.1'
  user: 'root',           // your MySQL username
  password: 'rootroot',
  database: 'seng513project',
  port: 3306,             // default MySQL port
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});


export default db;

// ----------------- HELPER FUNCTION -----------------
function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// ----------------- DATABASE FUNCTION -----------------
export async function addClient(user_email, full_name, password, user_name = null, account_type = "client") {
  let flag;
  const hashedPassword = hashPassword(password);

  const connection = await db.getConnection(); // get a connection from the pool

  try {
    await connection.beginTransaction(); // optional, to ensure atomicity

    // Insert into User table
    const insertUser = `
      INSERT INTO User (user_email, full_name, password, user_name, account_type)
      VALUES (?, ?, ?, ?, ?);
    `;
    await connection.execute(insertUser, [user_email, full_name, hashedPassword, user_name, account_type]);

    // Insert into Client table (linked by user_email)
    const insertClient = `
      INSERT INTO Client (user_email)
      VALUES (?);
    `;
    await connection.execute(insertClient, [user_email]);

    await connection.commit();

    console.log(`✅ Client '${user_email}' successfully added.`);
    flag = true;

  } catch (err) {
    await connection.rollback();

    if (err.code === "ER_DUP_ENTRY") { // duplicate entry
      console.log(`⚠️ Duplicate entry, or user already exist`);
      flag = "exist";
    } else {
      console.log(`❌ Database error: ${err.message}`);
      flag = false;
    }

  } finally {
    connection.release(); // release the connection back to the pool
    return flag;
  }
}
