import db from '../lib/db.js';
import {hashPassword} from '../lib/db.js';

// to run, node scripts/PopulateDB.js

//---- mySQL information ----//
const DB_NAME = 'seng513project';
//--------------------------//

async function populateDatabase() {
  try {
    await db.query(`USE \`${DB_NAME}\`;`);

    console.log('Populating the database...');

    const hashedPasswordAdmin = (await hashPassword('adminpass')).trim();
    const hashedPasswordJane = (await hashPassword('janepass')).trim();
    const hashedPasswordJohn = (await hashPassword('johnpass')).trim();
    const hashedPasswordJack = (await hashPassword('jackpass')).trim();
    //console.log('Jane hashed = ', hashedPasswordJane);

    // Users
    await db.query(
        `INSERT INTO User (user_email, full_name, password, user_name, account_type)
        VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?), (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)`,
        [
            'admin1@ucalgary.ca', 'System Admin', hashedPasswordAdmin, 'admin1', 'admin',
            'jane@ucalgary.ca', 'Jane Doe', hashedPasswordJane, 'jdoe', 'client',
            'john@ucalgary.ca', 'John Smith', hashedPasswordJohn, 'jsmith', 'client',
            'jack@ucalgary.ca', 'Jack Black', hashedPasswordJack, 'jblack', 'client',
        ]
    );


    // assigning user roles
    await db.query(`
        INSERT INTO Admin (user_email) VALUES
        ('admin1@ucalgary.ca');
        `);

    await db.query(`
        INSERT INTO Client (user_email) VALUES
        ('jane@ucalgary.ca'),
        ('john@ucalgary.ca'),
        ('jack@ucalgary.ca');
        `);

    // Friends setup
    await db.query(`
        INSERT INTO Friends (user1, user2, status) VALUES
        ('jane@ucalgary.ca', 'john@ucalgary.ca', 'accepted'),
        ('jack@ucalgary.ca', 'john@ucalgary.ca', 'accepted');
    `);

    // Schedule indexing
    await db.query(`
      INSERT INTO Schedule (schedule_name, program, user_email) VALUES
      ('jane schedule', 'Computer Science', 'jane@ucalgary.ca'),
      ('john schedule', 'Computer Science', 'john@ucalgary.ca'),
      ('jack schedule', 'Computer Science', 'jack@ucalgary.ca'),
      ('janes awesome schedule', 'Computer Science', 'jane@ucalgary.ca');
    `);
    // Courses
    // currently not accounting for prerequisites or antirequisites
    await db.query(`
      INSERT INTO Courses (course_title, course_code, institutions, section, time, year_semester) VALUES
      ('Intro to Computer Science 1', 'CPSC 231', 'UCalgary', 'L01', 'MWF 10:00-10:50', '2025 Winter'), -- ID1
      ('Software Engineering Principles', 'SENG 300', 'UCalgary', 'L02', 'TR 14:00-15:15', '2025 Winter'), -- ID2
      ('Data Structures', 'CPSC 331', 'UCalgary', 'L01', 'MWF 13:00-13:50', '2025 Winter'), -- ID3
      ('Computer Machinery 1', 'CPSC 355', 'UCalgary', 'L01', 'MWF 13:00-13:50', '2025 Winter'), -- ID4
      ('Computer Machinery 2', 'CPSC 359', 'UCalgary', 'L01', 'TR 12:30-13:45', '2025 Winter'), -- ID5
      ('Computer Networks', 'CPSC 441', 'UCalgary', 'L01', 'TR 12:30-13:45', '2025 Winter'), -- ID6
      ('Programming Paradigms', 'CPSC 449', 'UCalgary', 'L01', 'TR 10:00-11:15', '2025 Winter'), -- ID7
      ('Operating Systems', 'CPSC 457', 'UCalgary', 'L01', 'MWF 9:00-9:50', '2025 Winter'), -- ID8
      ('Information Security and Privacy', 'CPSC 329', 'UCalgary', 'L01', 'MWF 12:00-12:50', '2025 Winter'), -- ID9
      ('Theoretical Foundations of Computer Science 1', 'CPSC 251', 'UCalgary', 'L01', 'MWF 9:00-9:50', '2025 Winter'), -- ID10
      ('Theoretical Foundations of Computer Science 2', 'CPSC 351', 'UCalgary', 'L01', 'MWF 15:00-15:50', '2025 Winter'), -- ID11
      ('Database Management Systems', 'CPSC 471', 'UCalgary', 'L01', 'TR 16:00-17:15', '2025 Winter'), -- ID12
      ('Intro to Computer Science 2', 'CPSC 233', 'UCalgary', 'L01', 'MWF 11:00-11:50', '2025 Winter'), -- ID13
      ('History of Computation', 'CPSC 409', 'UCalgary', 'L01', 'TR 14:00-15:15', '2025 Winter'); -- ID14    `);

    // Tutorials
    await db.query(`
      INSERT INTO Tutorials (time, section, course_id) VALUES
      ('MW 18:00-20:00', 'T01', 1),
      ('TR 17:00-17:50', 'T02', 2),
      ('TR 18:00-18:50', 'T01', 3);
    `);

    // Pre assigning courses to user schedules
    // Note: Some courses do not have tutorials, hence tutorial_id is NULL
    // Jane: CPSC 231 (with tutorial), SENG 300 (with tutorial), CPSC 329 (no tutorial), CPSC 457 (no tutorial)
    // John: CPSC 233 (no tutorial), CPSC 331 (with tutorial), CPSC 359 (no tutorial)
    // Jack: CPSC 441 (no tutorial), CPSC 449 (no tutorial), CPSC 351 (no tutorial)
    await db.query(`
      INSERT INTO Schedule_and_Courses (tutorial_id, course_id, schedule_id, colour) VALUES
      (1, 1, 1, '45F74C'), -- green
      (2, 2, 1, 'FF5733'), -- red
      (NULL, 9, 1, '335BFF'), -- blue
      (NULL, 8, 1, 'FDD835'), -- yellow
      
      (NULL, 1, 2, '45F74C'),
      (3, 3, 2, '45F74C'),
      (NULL, 5, 2, 'FF5733'),
      (2, 2, 2, '335BFF'),

      (NULL, 6, 3, '335BFF'),
      (NULL, 7, 3, 'FDD835'),
      (NULL, 11, 3, 'FF5733'),
      (3, 3, 3, '45F74C'),
      (NULL, 9, 3, 'FDD835'),

      (NULL, 9, 4, '45F74C'),
      (3, 3, 4, 'FF5733'),
      (NULL, 14, 4, '335BFF'),
      (NULL, 11, 4, 'FDD835');
    `);

    // Pre assigning reviews
    await db.query(`
      INSERT INTO Reviews (workload_ratings, difficulty_ratings, comments, schedule_id, user_email, overall_ratings) VALUES
      (3, 2, 'Pretty manageable workload.', 1, 'jane@ucalgary.ca', 4),
      (4, 4, 'Challenging but fair.', 2, 'john@ucalgary.ca', 3),
      (2, 3, 'Good school life balance.', 3, 'jack@ucalgary.ca', 5),
      (5, 5, 'Dis the best schedule ever', 4, 'jack@ucalgary.ca', 5);

    `);

    // Reviews Control
    await db.query(`
      INSERT INTO Reviews_Control (admin_email, review_id, action) VALUES
      ('admin1@ucalgary.ca', 1, 'approved'),
      ('admin1@ucalgary.ca', 2, 'approved'),
      ('admin1@ucalgary.ca', 3, 'approved');
    `);

    console.log('\n---------------------------------\nDummy data inserted successfully\n---------------------------------');

    } catch (error) {
      console.error('Error populating the database with dummy data: ', error);
    } finally {
      db.end();
      // Close the database connection
    }
}

populateDatabase();