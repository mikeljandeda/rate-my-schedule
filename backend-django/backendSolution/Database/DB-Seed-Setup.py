import mysql.connector

# ---------- CONFIGURE YOUR MYSQL LOGIN HERE ----------
HOST = "localhost"
USER = "root"
PASSWORD = "rootroot"
DB_NAME = "seng513project"
# -----------------------------------------------------

def drop_database(cursor, db_name):
    """Deletes the database if it exists."""
    cursor.execute(f"DROP DATABASE IF EXISTS {db_name};")
    print(f"Database '{db_name}' dropped (if it existed).")

def create_database(cursor, db_name):
    """Creates the database if it doesn’t exist."""
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name};")
    print(f"Database '{db_name}' created or already exists.")

def create_tables(cursor):
    """Creates all required tables for the project."""
    # Switch to our database
    cursor.execute(f"USE {DB_NAME};")

    tables = [

        # User
        """
        CREATE TABLE IF NOT EXISTS User (
          user_email VARCHAR(255) NOT NULL PRIMARY KEY,
          full_name VARCHAR(255) NOT NULL,
          password VARCHAR(255) NOT NULL,
          user_name VARCHAR(255),
          account_type VARCHAR(255)
        );
        """,

        # Admin (Child of User)
        """
        CREATE TABLE IF NOT EXISTS Admin (
          user_email VARCHAR(255) NOT NULL PRIMARY KEY,
          FOREIGN KEY (user_email) REFERENCES User(user_email) ON DELETE CASCADE
        );
        """,

        # Client (Child of User)
        """
        CREATE TABLE IF NOT EXISTS Client (
          user_email VARCHAR(255) NOT NULL PRIMARY KEY,
          FOREIGN KEY (user_email) REFERENCES User(user_email) ON DELETE CASCADE
        );
        """,

        # Friends (Children of Client)
        """
        CREATE TABLE IF NOT EXISTS Friends (
          friends_id INT AUTO_INCREMENT PRIMARY KEY,
          user1 VARCHAR(255) NOT NULL,
          user2 VARCHAR(255) NOT NULL,
          status VARCHAR(255),
          FOREIGN KEY (user1) REFERENCES Client(user_email) ON DELETE CASCADE,
          FOREIGN KEY (user2) REFERENCES Client(user_email) ON DELETE CASCADE
        );
        """,

        # Schedule (Child of Client)
        """
        CREATE TABLE IF NOT EXISTS Schedule (
          schedule_id INT AUTO_INCREMENT PRIMARY KEY,
          user_email VARCHAR(255) NOT NULL,
          FOREIGN KEY (user_email) REFERENCES Client(user_email) ON DELETE CASCADE
        );
        """,

        # Courses
        """
        CREATE TABLE IF NOT EXISTS Courses (
          course_id INT AUTO_INCREMENT PRIMARY KEY,
          course_title VARCHAR(255),
          course_code VARCHAR(255),
          institutions VARCHAR(255),
          section VARCHAR(255),
          time VARCHAR(255),
          year_semester VARCHAR(255)
        );
        """,

        # Tutorials (Child of Courses)
        """
        CREATE TABLE IF NOT EXISTS Tutorials (
          tutorial_id INT AUTO_INCREMENT PRIMARY KEY,
          time VARCHAR(255),
          section VARCHAR(255),
          course_id INT NOT NULL,
          FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
        );
        """,

        # Schedule_and_Courses (Children of Courses and Schedule)
        """
        CREATE TABLE IF NOT EXISTS Schedule_and_Courses (
          course_id INT NOT NULL,
          schedule_id INT NOT NULL,
          PRIMARY KEY (course_id, schedule_id),
          FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
          FOREIGN KEY (schedule_id) REFERENCES Schedule(schedule_id) ON DELETE CASCADE
        );
        """,

        # Reviews (Child of Schedule and Client)
        """
        CREATE TABLE IF NOT EXISTS Reviews (
          reviews_id INT AUTO_INCREMENT PRIMARY KEY,
          workload_ratings INT,
          difficulty_ratings INT,
          comments VARCHAR(255),
          schedule_id INT,
          user_email VARCHAR(255),
          FOREIGN KEY (schedule_id) REFERENCES Schedule(schedule_id) ON DELETE CASCADE,
          FOREIGN KEY (user_email) REFERENCES Client(user_email) ON DELETE CASCADE
        );
        """,

        # Reviews_Control (Child of Admin and Reviews)
        """
        CREATE TABLE IF NOT EXISTS Reviews_Control (
          admin_email VARCHAR(255) NOT NULL,
          review_id INT NOT NULL,
          action VARCHAR(255),
          PRIMARY KEY (admin_email, review_id),
          FOREIGN KEY (admin_email) REFERENCES Admin(user_email) ON DELETE CASCADE,
          FOREIGN KEY (review_id) REFERENCES Reviews(reviews_id) ON DELETE CASCADE
        );
        """
    ]

    for query in tables:
        cursor.execute(query)
    print("All tables created successfully.")


def main():
    # Connect to MySQL
    conn = mysql.connector.connect(
        host=HOST,
        user=USER,
        password=PASSWORD
    )
    cursor = conn.cursor()

    # Recreate the database
    drop_database(cursor, DB_NAME)
    create_database(cursor, DB_NAME)
    create_tables(cursor)

    cursor.close()
    conn.close()
    print("Setup complete ✅")


if __name__ == "__main__":
    main()