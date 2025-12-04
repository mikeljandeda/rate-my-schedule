import mysql from 'mysql2/promise';
import db from '../lib/db.js';


// to run, node scripts/DatabaseSetup.js
// ---------- CONFIGURE YOUR MYSQL LOGIN HERE ----------
// const HOST = process.env.DB_HOST;
// const USER = process.env.DB_USER;
// const PASSWORD = process.env.DB_PASS;
// const DB_NAME = process.env.DB_NAME;
// -----------------------------------------------------


// for the docker file
const HOST = process.env.DB_HOST;
const USER = process.env.DB_USER;
const PASSWORD = process.env.DB_PASS;
const DB_NAME = process.env.DB_NAME;

async function dropDatabase(connection, dbName) {
  await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\`;`);
  console.log(`Database '${dbName}' dropped (if it existed).`);
}

async function createDatabase(connection, dbName) {
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
  console.log(`Database '${dbName}' created or already exists.`);
}

async function createTables(connection) {
  await connection.query(`USE \`${DB_NAME}\`;`);

  const tables = [

    // User
    `
    CREATE TABLE IF NOT EXISTS User (
      user_email VARCHAR(255) NOT NULL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      password VARCHAR(255) NOT NULL,
      user_name VARCHAR(255) UNIQUE,
      account_type VARCHAR(255)
    );
    `,

    // Admin (Child of User)
    `
    CREATE TABLE IF NOT EXISTS Admin (
      user_email VARCHAR(255) NOT NULL PRIMARY KEY,
      FOREIGN KEY (user_email) REFERENCES User(user_email) ON UPDATE CASCADE ON DELETE CASCADE
    );
    `,

    // Client (Child of User)
    `
    CREATE TABLE IF NOT EXISTS Client (
      user_email VARCHAR(255) NOT NULL PRIMARY KEY,
      FOREIGN KEY (user_email) REFERENCES User(user_email) ON UPDATE CASCADE ON DELETE CASCADE
    );
    `,

    // Friends
    `
    CREATE TABLE IF NOT EXISTS Friends (
      friends_id INT AUTO_INCREMENT PRIMARY KEY,
      user1 VARCHAR(255) NOT NULL,
      user2 VARCHAR(255) NOT NULL,
      status VARCHAR(255),
      FOREIGN KEY (user1) REFERENCES Client(user_email) ON UPDATE CASCADE ON DELETE CASCADE,
      FOREIGN KEY (user2) REFERENCES Client(user_email) ON UPDATE CASCADE ON DELETE CASCADE
    );
    `,

    // Schedule
    `
    CREATE TABLE IF NOT EXISTS Schedule (
      schedule_id INT AUTO_INCREMENT PRIMARY KEY,
      schedule_name VARCHAR(255),
      program VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      user_email VARCHAR(255) NOT NULL,
      FOREIGN KEY (user_email) REFERENCES Client(user_email) ON UPDATE CASCADE ON DELETE CASCADE
    );
    `,

    // Courses
    `
    CREATE TABLE IF NOT EXISTS Courses (
      course_id INT AUTO_INCREMENT PRIMARY KEY,
      course_title VARCHAR(255),
      course_code VARCHAR(255),
      institutions VARCHAR(255),
      section VARCHAR(255),
      time VARCHAR(255),
      year_semester VARCHAR(255)
    );
    `,

    // Tutorials
    `
    CREATE TABLE IF NOT EXISTS Tutorials (
      tutorial_id INT AUTO_INCREMENT PRIMARY KEY,
      time VARCHAR(255),
      section VARCHAR(255),
      course_id INT NOT NULL,
      FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
    );
    `,

    // Schedule_and_Courses
    `
    CREATE TABLE IF NOT EXISTS Schedule_and_Courses (
      course_id INT NOT NULL,
      schedule_id INT NOT NULL,
      tutorial_id INT,
      colour VARCHAR(20),
      PRIMARY KEY (course_id, schedule_id),
      FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
      FOREIGN KEY (schedule_id) REFERENCES Schedule(schedule_id) ON DELETE CASCADE,
      FOREIGN KEY (tutorial_id) REFERENCES Tutorials(tutorial_id) ON DELETE CASCADE
    );
    `,

    // Reviews
    `
    CREATE TABLE IF NOT EXISTS Reviews (
      reviews_id INT AUTO_INCREMENT PRIMARY KEY,
      workload_ratings INT,
      difficulty_ratings INT,
      comments TEXT,
      schedule_id INT,
      user_email VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      report_flag BOOLEAN DEFAULT FALSE,  
      FOREIGN KEY (schedule_id) REFERENCES Schedule(schedule_id) ON DELETE CASCADE,
      FOREIGN KEY (user_email) REFERENCES Client(user_email) ON UPDATE CASCADE ON DELETE CASCADE
    );
    `,

    // Reviews_Control
    `
    CREATE TABLE IF NOT EXISTS Reviews_Control (
      admin_email VARCHAR(255) NOT NULL,
      review_id INT NOT NULL,
      action VARCHAR(255),
      PRIMARY KEY (admin_email, review_id),
      FOREIGN KEY (admin_email) REFERENCES Admin(user_email) ON UPDATE CASCADE ON DELETE CASCADE,
      FOREIGN KEY (review_id) REFERENCES Reviews(reviews_id) ON DELETE CASCADE
    );
    `
  ];

  for (const query of tables) {
    await connection.query(query);
  }
  console.log('All tables created successfully.');
}

async function main() {

  await dropDatabase(db, DB_NAME);
  await createDatabase(db, DB_NAME);
  await createTables(db);

  await db.end();
  console.log('Setup complete ✅');
}

main().catch((err) => {
  console.error('Error during setup:', err);
});
