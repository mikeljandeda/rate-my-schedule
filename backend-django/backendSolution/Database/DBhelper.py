import mysql.connector

import hashlib

# ---------- CONFIGURE YOUR MYSQL CONNECTION ----------
HOST = "localhost"
USER = "root"
PASSWORD = "rootroot"
DATABASE = "seng513project"
# -----------------------------------------------------

#-----------------HELPER FUNCTION-------------------------
def hash_password(password: str) -> str:
    sha_signature = hashlib.sha256(password.encode()).hexdigest()
    return sha_signature


#------------------DATABASE----------------------------

def add_client(user_email, full_name, password, user_name=None, account_type="client"):
    """Add a new user as a client (inserts into both User and Client tables)."""
    flag = ""
    try:
        # Connect to database
        conn = mysql.connector.connect(
            host=HOST,
            user=USER,
            password=PASSWORD,
            database=DATABASE
        )
        cursor = conn.cursor()

        # Insert into User table
        insert_user = """
            INSERT INTO User (user_email, full_name, password, user_name, account_type)
            VALUES (%s, %s, %s, %s, %s);
        """

        cursor.execute(insert_user, (user_email, full_name, password, user_name, account_type))

        # Insert into Client table (linked by user_email)
        insert_client = """
            INSERT INTO Client (user_email)
            VALUES (%s);
        """
        cursor.execute(insert_client, (user_email,))

        conn.commit()
        print(f"✅ Client '{user_email}' successfully added.")

        flag = True

    except mysql.connector.Error as err:
        conn.rollback()
        if err.errno == 1062:  # Duplicate entry
            print(f"⚠️  User '{user_email}' already exists.")
            flag = "exist"
        else:
            print(f"❌ Database error: {err}")
            flag = False
    finally:
            cursor.close()
            conn.close()
            return flag
