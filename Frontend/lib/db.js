import mysql from 'mysql2/promise';
import crypto from "crypto";

// Create a connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST,   // "db" in docker-compose
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});


export default db;

// ----------------- HELPER FUNCTION -----------------
/**
 * This function provides the ability to hash plain text
 * The hashing algorithm implemented is SHA 256
 * @param {string} password The plain text password
 * @returns 
 * @author Tan Michael Olsen
 */
export function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// ----------------- DATABASE CLIENT FUNCTION -----------------
/**
 * This functions retrieves the full name associated to the account email
 * @param {string} email The email associated to an account
 * @returns The Full name of the user associated with the email. If not found, null is returned
 * @author Tan Michael Olsen
 */
export async function getFullNameByEmail(email){

  if (!email) {
    console.error('Error: Email must be provided to retrieve full name.');
    return null;
  }

  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the SELECT query
    const query = `
      SELECT full_name 
      FROM User 
      WHERE user_email = ?;
    `;

    // 3. Execute the query
    const [rows] = await connection.query(query, [email]);

    // 4. Check the result
    if (rows.length > 0) {
      // Return the full_name string
      return rows[0].full_name;
    } else {
      // User not found
      return null;
    }

  } catch (error) {
    console.error('❌ Database error in getFullNameByEmail:', error);
    return null;
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
/**
 * This function creates a user account record on the database
 * @param {string} user_email The email to be used to register the account
 * @param {string} full_name The full name to be registered to the account
 * @param {string} password  The password of the account
 * @param {string} user_name The user_name of the account
 * @param {string} account_type The account type of the account to be made. On default it is set to client
 * @returns {boolean} True if account creation is successful. Otherwise, false
 * @author Tan Michael Olsen
 */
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

    flag = true;

  } catch (err) {
    await connection.rollback();

    if (err.code === "ER_DUP_ENTRY") { // duplicate entry
      flag = "exist";
    } else {
      flag = false;
    }

  } finally {
    connection.release(); // release the connection back to the pool
    return flag;
  }
 
}

/**
 * This function basically compares the user typed in email and password to the associated record (email, and password) in the database
 * @param {string} email  The account email used for logging in
 * @param {string} password The password for the account
 * @returns {Promise<boolean>} True indicates that the email and password matches with the record in the database. False otherwise.
 * @author Tan Michael Olsen
 */
export async function checkLogin(email, password) {
  try {
    const hashedPassword = hashPassword(password);

    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      "SELECT password FROM User WHERE user_email = ?",
      [email]
    );
    connection.release();

    if (rows.length === 0) return false; // user not found

    const storedPassword = rows[0].password;
    return storedPassword === hashedPassword; // true if match
  } catch (err) {
    console.error("Database error in checkLogin:", err);
    return false;
  }
}

/**
 * Retrieves the account username associated to an email
 * @param {string} email - The account email
 * @returns {Promise<string|null>} - returns username associated to the account. Returns null if failed to retrieve.
 * @author Tan Michael Olsen
 */
export async function getUsernameByEmail(email) {
  try {
    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      "SELECT user_name FROM User WHERE user_email = ?",
      [email]
    );
    connection.release();

    if (rows.length === 0) return null; // user not found
    return rows[0].user_name;
  } catch (err) {
    console.error("Database error in getUsernameByEmail:", err);
    return null;
  }
}

/**
 * Searches the User table for usernames matching a given keyword.
 * The search is case-insensitive and checks if the keyword is present anywhere
 * in the username (e.g., 'taco' matches 'tacocat', 'mytaco', and 'taco_bell').
 *
 * @param {string} searchKeyword The string to search for in usernames.
 * @returns {Promise<Array<Object>>} A promise that resolves to an array of user objects.
 * @author Tan Michael Olsen
 */
export async function searchUsersByUsername_Client(searchKeyword) {
  if (!searchKeyword || searchKeyword.trim() === '') {
    return []; // Return empty array if the keyword is empty
  }


  // 1. Prepare the search term for LIKE operator
  //    - .trim() removes leading/trailing spaces.
  //    - We wrap it in % to match the keyword anywhere in the username.
  //    - It is crucial to use db.escape() or a prepared statement to prevent SQL injection.
  const searchTerm = `%${searchKeyword.trim()}%`;

  // 2. Define the SQL query
  //    - We search in the 'User' table.
  //    - We use `LOWER(user_name)` to make the search case-insensitive.

  const sql = `
    SELECT
        user_email,
        user_name

    FROM
        User
    WHERE
        user_name LIKE ? AND account_type = 'client'
    ORDER BY
        user_name ASC;
  `;

  try {
    // 3. Execute the query using a prepared statement (safer and cleaner)
    //    The 'searchTerm' variable is automatically escaped and inserted by mysql2/promise.
    //const [rows] = await db.query(sql, [searchTerm]);

    const connection = await db.getConnection();
    const [rows] = await connection.execute(sql, [searchTerm]);
    connection.release()
    return rows;
  } catch (error) {
    console.error('Error searching for users by username:', error);
    connection.release();
    // Depending on your application, you might re-throw the error or return an empty array
    throw new Error('Database search failed.');
  }
}

/**
 * Add friends to a user account
 * The logic relies on User1 follows User2 (but not vice versa)
 * 
 *
 * @param {string} User1 A string of user1 account username
 * @param {string} User2 A string of user2 account username
 * @returns {boolean} If adding a friend is successful, true is returned. Otherwise false
 * @author Tan Michael Olsen
 */
export async function AddFriend_Client(User1, User2){
  User1 = User1.trim();
  User2 = User2.trim();

  // 1. Get Emails
  const User1Email = await GetUserEmailByUsername(User1);
  const User2Email = await GetUserEmailByUsername(User2);

  if (User1Email === null || User2Email === null || User1Email === User2Email){
    // Fail if one or both users don't exist, or if trying to follow self.
    return false;
  }
  
  // Initialize connection variable outside try block
  let connection;
  
  try {
    // === START MANUAL CONNECTION MANAGEMENT ===
    // 2. Acquire a connection from the pool
    connection = await db.getConnection(); 

    // 3. Check for Existing Follow Relationship (User1 follows User2)
    const [existing] = await connection.query( // Use 'connection.query'
      `
      SELECT friends_id 
      FROM Friends 
      WHERE user1 = ? AND user2 = ? 
      `,
      [User1Email, User2Email]
    );

    if (existing.length > 0) {
      return true; 
    }

    // 4. Insert New Follow Relationship (User1 follows User2)
    const [result] = await connection.query( // Use 'connection.query'
      `
      INSERT INTO Friends (user1, user2, status)
      VALUES (?, ?, 'Active')
      `,
      [User1Email, User2Email]
    );

    // Check if the insertion was successful
    if (result.affectedRows === 1) {
      return true;
    } else {
      return false;
    }

  } catch (error) {
    console.error('Database error in AddFriend_Client:', error);
    return false;
  } finally {
    // === END MANUAL CONNECTION MANAGEMENT ===
    // 5. IMPORTANT: Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
/**
 * Remove friends to a user account
 * The logic relies on User1 unfollows User2 (but not vice versa)
 * *
 * @param {string} User1 A string of user1 account username (The Unfollower)
 * @param {string} User2 A string of user2 account username (The Unfollowed)
 * @returns {boolean} If unfollowing (unfriend) is successful, true is returned. Other wise false
 * @author Tan Michael Olsen
 * 
 * False if One or both usernames are invalid/non-existent. The function cannot proceed because it failed to retrieve a required user_email from the User table. This prevents the execution of the DELETE query.
 *  False if The follower and followed usernames are the same
 * False if An unrecoverable technical error occurred during the execution of the database commands (e.g., the connection failed, SQL syntax was wrong, or a timeout occurred).
 */
export async function RemoveFriend_Client(User1, User2){
  User1 = User1.trim();
  User2 = User2.trim();

  // 1. Get Emails
  const User1Email = await GetUserEmailByUsername(User1);
  const User2Email = await GetUserEmailByUsername(User2);

  if (User1Email === null || User2Email === null || User1Email === User2Email){
    // Fail if one or both users don't exist, or if trying to remove self.
    return false;
  }
  
  // Initialize connection variable outside try block
  let connection;
  
  try {
    // 2. Acquire a connection from the pool
    connection = await db.getConnection(); 

    // 3. Delete the one-way follow relationship (User1 unfollows User2)
    // We only delete the record where user1 is the follower (User1Email) 
    // and user2 is the followed (User2Email).
    const [result] = await connection.query(
      `
      DELETE FROM Friends 
      WHERE user1 = ? AND user2 = ?
      `,
      [User1Email, User2Email]
    );

    // 4. Check results: 
    // A successful removal means affectedRows is 1 (relationship existed and was deleted)
    // or 0 (relationship did not exist, but the goal—that they are no longer following—is met).
    if (result.affectedRows >= 0) {
      return true;
    } else {
      // This path should ideally not be reached if the query executes successfully
      return false;
    }

  } catch (error) {
    console.error('Database error in RemoveFriend_Client:', error);
    return false;
  } finally {
    // 5. IMPORTANT: Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * Retrieves the list of usernames that the specified user is actively following.
 * This looks for all relationships where the input user is the 'user1' (follower).
 * @param {string} user The account username of the follower.
 * @returns {Array<string>} List of usernames that the user follows, or an empty array.
 * @author Tan Michael Olsen
 */
export async function GetFriends_Client(user){
  user = user.trim();

  // 1. Get User Email (This must be done outside the connection block as it's a prerequisite)
  // Assuming GetUserEmailByUsername is available via import or scope.
  const UserEmail = await GetUserEmailByUsername(user); 

  if (UserEmail === null) {
    console.error(`Error: User '${user}' not found. Cannot retrieve following list.`);
    return []; 
  }

  let connection;
  
  try {
    // 2. Acquire a connection from the pool
    connection = await db.getConnection(); 

    // 3. Query the Friends table: 
    //    - WHERE F.user1 = ?: Filters for relationships where the current user is the FOLLOWER.
    //    - JOIN User AS U2 ON F.user2 = U2.user_email: Gets the username of the FOLLOWED user.
    const [rows] = await connection.query(
      `
      SELECT 
          U2.user_name AS followed_username
      FROM Friends AS F
      JOIN User AS U2 ON F.user2 = U2.user_email  -- Join on the user2 email to get the username of the followed person
      WHERE F.user1 = ? 
      `,
      // Parameter: The current user's email is used for the user1 filter
      [UserEmail] 
    );

    // 4. Process results: Extract usernames and ensure uniqueness
    const followedUsernames = rows
        .map(row => row.followed_username)
        .filter(name => name !== null); 

    // Use a Set to ensure no duplicates, then return as an array
    return Array.from(new Set(followedUsernames));

  } catch (error) {
    console.error('Database error in GetFriends_Client:', error);
    return [];
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * Adds a comment (review) to a schedule
 * @param {string} username The user account username
 * @param {int} workload_ratings  The user's input workload rating
 * @param {int} difficulty_ratings  The user's input difficulty rating
 * @param {int} schedule_id         The id of the schedule to be commented
 * @param {string} comment    The user's input comment of the schedule
 * @return {boolean} Review_id for newly added comment, false for failed operation
 * @author Tan Michael Olsen
 */
export async function addComment_Client(username, workload_ratings, difficulty_ratings, schedule_id, comment){
  // 1. Get User Email
  const useremail = await GetUserEmailByUsername(username);

  if (!useremail) {
    console.error(`Error: User '${username}' not found. Cannot add review.`);
    return false;
  }
  
  // Basic validation check for required data
  if (schedule_id == null || workload_ratings == null || difficulty_ratings == null ) {
      console.error('Missing required rating or schedule ID for review.');
      return false;
  }

  let connection;
  
  try {
    // 2. Acquire a connection from the pool
    connection = await db.getConnection(); 

    // 3. Prepare the INSERT query. 
    const query = `
      INSERT INTO Reviews (
          workload_ratings, 
          difficulty_ratings,
          comments,
          schedule_id, 
          user_email
      ) VALUES (?, ?, ?, ?, ?)
    `;
    
    // 4. Execute the query
    const [result] = await connection.query(query, [
      workload_ratings,
      difficulty_ratings,
      comment,
      schedule_id,
      useremail
    ]);

    // 5. Check the result and return the new ID
    if (result.affectedRows === 1) {
      // Access the auto-generated ID from the result object
      const newReviewId = result.insertId; 
      // Return the new review ID
      return newReviewId;
    } else {
      console.error('Failed to insert review, affectedRows was 0.');
      return false; 
    }

  } catch (error) {
    // 6. Handle errors
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        console.error(`Error: Schedule ID ${schedule_id} or Client email ${useremail} does not exist. Foreign key constraint failed.`);
    } else {
        console.error('Database error in addComment_Client:', error);
    }
    return false; // Failure due to database error
  } finally {
    // 7. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
/**
 * This function deletes an account in the database given a username
 * @param {string} username The account username
 * @returns {boolean} True if account deletion is successful, else false
 * @author Tan Michael Olsen
 */
export async function deleteAccount_Client_Settings(username){
  
  if (!username) {
    console.error('Error: Username must be provided for account deletion.');
    return false;
  }

  // 1. Get User Email
  // Assuming GetUserEmailByUsername is defined elsewhere and returns the user's email.
  const user_email = await GetUserEmailByUsername(username);

  if (!user_email) {
    console.error(`Error: User '${username}' not found. Cannot delete account.`);
    return false;
  }

  let connection;

  try {
    // 2. Acquire a connection from the pool
    connection = await db.getConnection();

    // 3. Prepare the DELETE query
    // Deleting from the User table handles all cascading deletes (Client, Admin, Schedule, etc.)
    const query = `
      DELETE FROM User
      WHERE user_email = ?;
    `;

    // 4. Execute the query
    const [result] = await connection.query(query, [user_email]);

    // 5. Check the result
    if (result.affectedRows === 1) {
      return true;
    } else if (result.affectedRows === 0) {
      // This case should ideally be caught by the initial GetUserEmailByUsername check,
      // but it handles the possibility that the email existed but the User record didn't.
      console.warn(`⚠️ Warning: Account for user '${username}' not found in User table. Nothing was deleted.`);
      return false; 
    }
    

  } catch (error) {
    console.error('❌ Database error in deleteAccount_Client:', error);
    return false;
  } finally {
    // 6. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * This function allows user to update their password
 * @param {string} username The account username
 * @param {string} newpassword The new password
 * @returns {boolean} True if password change is successful, else false 
 * @author Tan Michael Olsen
 */
export async function updatePassword_Client_Settings(username, newpassword){

  // --- FIX APPLIED HERE ---
  // Check for null or undefined input *before* calling hashPassword
  if (!username || !newpassword) {
    console.error('Error: Username and new password must be provided.');
    return false;
  }

  // Assuming hashPassword is a synchronous utility function available in scope
  const HashedPassword = hashPassword(newpassword) // This line will no longer throw on null input

  // 1. Get User Email
  // Assuming GetUserEmailByUsername is defined elsewhere and returns the user's email.
  const user_email = await GetUserEmailByUsername(username);

  if (!user_email) {
    console.error(`Error: User '${username}' not found. Cannot update password.`);
    return false;
  }

  let connection;

  try {
    // 2. Acquire a connection from the pool
    connection = await db.getConnection();

    // 3. Prepare the UPDATE query
    const query = `
      UPDATE User
      SET password = ?
      WHERE user_email = ?;
    `;

    // 4. Execute the query
    const [result] = await connection.query(query, [HashedPassword, user_email]);

    // 5. Check the result
    if (result.affectedRows === 1) {
      return true;
    } else if (result.affectedRows === 0) {
      // This happens if the user_email exists but was not found in the User table (or password was the same).
      console.warn(`⚠️ Warning: No rows updated for user '${username}'. Account may not exist or password was unchanged.`);
      return false; 
    }
    
    // NOTE: Added a final return to ensure the function always exits with a boolean
    //return false; 

  } catch (error) {
    console.error('❌ Database error in updatePassword_Client_Settings:', error);
    return false;
  } finally {
    // 6. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * This functions verifies the old password
 * @param {string} username The account username
 * @param {string} oldpassword The old account password
 * @returns {boolean} True if old password matches, else false
 * @author Tan Michael Olsen
 */
export async function verifyCurrentPassword_Client_Settings(username, oldpassword){
  
  // 1. Input Validation
  if (!username || !oldpassword) {
    console.error('Error: Username and old password must be provided for verification.');
    return false;
  }

  // NOTE: Assuming hashPassword is a synchronous utility function available in scope.
  // In a real application, you should use a secure comparison method like bcrypt.compare()
  // which takes the plain text and the stored hash.
  const hashedoldpassword = hashPassword(oldpassword);
  
  // 2. Get User Email
  // Assuming GetUserEmailByUsername is defined elsewhere and returns the user's email.
  const useremail = await GetUserEmailByUsername(username);

  if (!useremail) {
    console.error(`Error: User '${username}' not found.`);
    return false;
  }

  let connection;

  try {
    // 3. Acquire a connection from the pool
    connection = await db.getConnection();

    // 4. Retrieve the stored hashed password from the database
    const query = `
      SELECT password 
      FROM User 
      WHERE user_email = ?;
    `;

    const [rows] = await connection.query(query, [useremail]);

    if (rows.length === 0) {
      // Should be caught by GetUserEmailByUsername, but serves as a safety check
      console.error(`Error: User '${username}' found by email but no User record exists.`);
      return false;
    }

    const storedHashedPassword = rows[0].password;

    // 5. Compare Hashes
    // ASSUMPTION: Direct string comparison of hashes is sufficient for your setup.
    if (storedHashedPassword === hashedoldpassword) {
      return true;
    } else {
      return false;
    }

  } catch (error) {
    console.error('❌ Database error in verifyCurrentPassword:', error);
    return false;
  } finally {
    // 6. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
/* Get the courses of a schedule_id = 1 (EXAMPLE)
SELECT c.course_code, c.course_title, c.time, tut.time AS tutorial_time
  FROM Courses c
  JOIN Schedule_and_Courses sc
    ON c.course_id = sc.course_id
  JOIN Tutorials tut
    ON c.course_id = tut.course_id
  WHERE sc.schedule_id = 1;
*/

/**
 * Update user information
 * @param {string} user_email The current logged in email
 * @param {string} new_username The new username
 * @param {string} new_userEmail The new email
 * @param {string} new_fullname The new full name
 * @returns {boolean} True if change is successful, else false 
 * If the email is changed, all foreign key references will be automatically updated due to ON UPDATE CASCADE
 * all parameters required, if they are not being updated please input the current values
 */
export async function updateAccountDetails(user_email, new_username, new_userEmail, new_fullname){
  let connection;

  try {
    connection = await db.getConnection();
    const [result] = await connection.execute(`
      UPDATE User
      SET user_name = ?, user_email = ?, full_name = ?
      WHERE user_email = ?;
    `, [new_username, new_userEmail, new_fullname, user_email]);
    if (result.affectedRows === 1) {
      return true;
    } else {
      console.warn(`No account found with email: ${user_email}. No changes made.`);
      return false; 
    }
  } catch (error) {
    console.error('Database error in updateAccountDetails:', error);
    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}


/**
 * Fetch all schedules from the database
 * @returns {Array<Object>} An array of schedule objects with their courses
 */
export async function getAllSchedules(user_email = null) {

  let connection;
  let schedules = [];

  try {
    connection = await db.getConnection();

    if (user_email) {
     [schedules] = await db.execute(
        `SELECT u.user_name, s.created_at, s.schedule_name, s.program, s.schedule_id
        FROM Schedule s
        JOIN User u 
          ON s.user_email = u.user_email
        WHERE s.user_email = ?`,
        [user_email]
      );
    } else {

    // Fetch all schedules with user info
    [schedules] = await connection.execute(
      `SELECT u.user_name, s.created_at, s.schedule_name, s.program, s.schedule_id 
      FROM Schedule s
      JOIN User u 
        ON s.user_email = u.user_email`
    );
  }

    // Fetch courses for each schedule
    for (let i = 0; i < schedules.length; i++) {
      const sched_id = schedules[i].schedule_id;
      const [fetched_courses] = await connection.execute(
        `SELECT c.course_code AS CourseCode, c.time, sc.colour, tut.time AS tutorial_time
        FROM Courses c
        JOIN Schedule_and_Courses sc
          ON c.course_id = sc.course_id
        LEFT JOIN Tutorials tut
          ON c.course_id = tut.course_id
        WHERE sc.schedule_id = ?`,
        [sched_id]
      );
      const [fetched_reviews] = await connection.execute(
        `SELECT u.user_name AS username, r.difficulty_ratings AS Difficulty_Rating, r.workload_ratings AS Workload_Rating,
                r.comments AS Comment, r.created_at AS TimeStamp, r.report_flag AS Report_Flag, r.reviews_id AS Review_id
        FROM Reviews r
        JOIN User u
          ON u.user_email = r.user_email
        WHERE r.schedule_id = ?
        ORDER BY r.created_at DESC`,
        [sched_id]
      );
      const [review_avg] = await connection.execute(
        `SELECT 
          Avg_Difficulty_Rating,
          Avg_Workload_Rating,
          ROUND((Avg_Difficulty_Rating + Avg_Workload_Rating) / 2, 1) AS Overall_Rating
        FROM (
          SELECT
            ROUND(AVG(r.difficulty_ratings), 1) AS Avg_Difficulty_Rating,
            ROUND(AVG(r.workload_ratings), 1) AS Avg_Workload_Rating
          FROM Reviews r
          WHERE r.schedule_id = ?
        ) AS Ratings_avg`,
        [sched_id]
      );
      schedules[i].courses = fetched_courses;
      schedules[i].Reviews = fetched_reviews;
      schedules[i].Overall_Ratings = review_avg[0].Overall_Rating;
      schedules[i].Avg_Difficulty_Rating = review_avg[0].Avg_Difficulty_Rating;
      schedules[i].Avg_Workload_Rating = review_avg[0].Avg_Workload_Rating;
      // Parse time into day, start, end
      schedules[i].courses.forEach(course => {
        let time_parse = course.time.split(' ');
        course.day = time_parse[0];
        course.start = time_parse[1].split('-')[0];
        course.end = time_parse[1].split('-')[1];

        // clean up
        delete course.time;
        // Parse tutorial time if exists
        if (course.tutorial_time !== null) {
          course.tutorial = ParseTutorialTime(course.tutorial_time, course.CourseCode);
        } else {
          course.tutorial = null;
        }
        // clean up
        delete course.tutorial_time;
        
        // format the lecture course code
        course.CourseCode = course.CourseCode + ' LEC';
      });
    }

    return schedules;
  } catch (error) {
    console.error('Database error in getAllSchedules: ', error);
    return [];
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// ----------------- DATABASE ADMIN FUNCTION -----------------

/**
 * Retrieves all flagged reviews (with all its attribute)
 * @returns {Array<Object> | null} All attributes of reviews where report_flag is TRUE if success. Else Null.
 * @author Tan Michael Olsen
 */
export async function getAllFlaggedComment_Admin(){
  
  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the SELECT query
    // Selects ALL columns (*) from the Reviews table
    // Filters for reviews where the report_flag is TRUE
    const query = `
      SELECT *
      FROM Reviews
      WHERE report_flag = TRUE;
    `;

    // 3. Execute the query
    const [rows] = await connection.query(query);

    // 4. Return the results
    if (rows.length > 0) {
      return rows; // Returns an array of review objects
    } else {
      return []; // Return an empty array if no flagged reviews exist
    }

  } catch (error) {
    console.error('❌ Database error in getAllFlaggedComment_Admin:', error);
    return null; // Return null on critical database failure
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * Resets the flag of a review
 * @param review_id The review id of the review
 * @returns True for success, else false
 * @author Tan Michael Olsen
 */
export async function resetFlagComment_Admin(review_id){
  
  if (review_id == null) {
    console.error('Error: Review ID must be provided.');
    return false;
  }

  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the UPDATE query
    // Sets report_flag = FALSE for the given review_id
    const query = `
      UPDATE Reviews
      SET report_flag = FALSE
      WHERE reviews_id = ?;
    `;

    // 3. Execute the query
    const [result] = await connection.query(query, [review_id]);

    // 4. Check the result
    if (result.affectedRows >= 1) {
      return true;
    } else if (result.affectedRows === 0) {
      // This happens if the review_id doesn't exist.
      console.warn(`⚠️ Warning: No review found with ID ${review_id}. Flag not reset.`);
      return false; 
    }
    
    // Should not be reached
    return true; 

  } catch (error) {
    console.error('❌ Database error in resetFlagComment_Admin:', error);
    return false;
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
/**
 * This function sets a comment flag to true for admin review.
 * @param {int} review_id 
 * @returns Returns True if flagging a comment was successful, otherwise false.
 * @author Tan Michael Olsen
 */
export async function setFlagComment_Client(review_id) {
  
  if (review_id == null) {
    console.error('Error: Review ID must be provided.');
    return false;
  }

  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the UPDATE query
    // This query sets report_flag = TRUE for the given review_id
    const query = `
      UPDATE Reviews
      SET report_flag = TRUE
      WHERE reviews_id = ?;
    `;

    // 3. Execute the query
    const [result] = await connection.query(query, [review_id]);

    // 4. Check the result
    // affectedRows can be 0 if the review_id doesn't exist, but we still consider it a success
    // in the sense that the flag IS set (or was already set).
    // However, for typical flag setting, we check if at least one row was affected.
    if (result.affectedRows >= 1) {
      return true;
    } else if (result.affectedRows === 0) {
      console.warn(`⚠️ Warning: No review found with ID ${review_id}. Flag not set.`);
      return false; 
    }
    
    // Should not be reached, but included for completeness
    return true; 

  } catch (error) {
    console.error('❌ Database error in setFlagComment_Client:', error);
    return false;
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}


/**
 * This function gives the ability to remove comments for the admins
 * @param {int} review_id 
 * @returns {boolean} True for success, else false
 * @author Tan Michael Olsen
 */
export async function removeComment_Admin(review_id){

  if (review_id == null) {
    console.error('Error: Review ID must be provided for deletion.');
    return false;
  }

  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the DELETE query
    // Deletes the review from the Reviews table based on the review_id
    const query = `
      DELETE FROM Reviews
      WHERE reviews_id = ?;
    `;

    // 3. Execute the query
    const [result] = await connection.query(query, [review_id]);

    // 4. Check the result
    if (result.affectedRows === 1) {
      return true;
    } else if (result.affectedRows === 0) {
      // This happens if the review_id did not exist in the table.
      console.warn(`⚠️ Warning: No review found with ID ${review_id}. Nothing was deleted.`);
      return false; 
    }
    

  } catch (error) {
    console.error('❌ Database error in removeComment_Admin:', error);
    return false;
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}

/**
 * This function checks whether an associated email account is an admin account
 * @param {string} AccountEmail The associated account email
 * @returns {boolean} True if associated email is admin, else false
 * @author Tan Michael Olsen
 */
export async function checkIfAdmin_Admin(AccountEmail){ // Using your provided name: cehckIfAdmin
  
  if (!AccountEmail) {
    console.error('Error: Account email must be provided for admin check.');
    return false;
  }

  let connection;

  try {
    // 1. Acquire a connection from the pool
    connection = await db.getConnection();

    // 2. Prepare the SELECT query
    // FIX: Changed the column name in the SELECT clause and the WHERE clause
    //      from 'admin_email' to the correct schema name: 'user_email'.
    const query = `
      SELECT user_email
      FROM Admin
      WHERE user_email = ?;
    `;

    // 3. Execute the query
    const [rows] = await connection.query(query, [AccountEmail]);

    // 4. Check the result
    if (rows.length > 0) {
      // An entry was found in the Admin table with this email
      return true;
    } else {
      // No entry was found
      return false;
    }

  } catch (error) {
    console.error('❌ Database error in cehckIfAdmin:', error);
    return false;
  } finally {
    // 5. Release the connection back to the pool
    if (connection) {
      connection.release();
    }
  }
}
// ----------------- DATABASE HELPER FUNCTION -----------------
/**
 * Search user account email based on username
 * @param {string} username
 * @returns {Array<string>} A string of user email
 * @author Tan Michael Olsen
 */
async function GetUserEmailByUsername(username) {
    try {
    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      "SELECT user_email FROM User WHERE user_name = ?",
      [username]
    );
    connection.release();

    if (rows.length === 0) return null; // user not found
    return rows[0].user_email;
  } catch (err) {
    console.error("Database error in getEmailByUsername:", err);
    return null;
  }
}

/**
 * Tutorial Parser Helper Function
 * @param {string} timeStr - e.g., 'TR 18:00-20:00'
 * @returns {Object} An object with tutorialCode, day, start, end
 */
function ParseTutorialTime(timeStr, courseCode) {
  const [days, times] = timeStr.split(' ');
  const tutorial = {
    CourseCode: courseCode + ' TUT',
    day: days,
    start: times.split('-')[0],
    end: times.split('-')[1]
  };
  return tutorial;
} 