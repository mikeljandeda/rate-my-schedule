This guide provides instructions for setting up and running the application using Docker Compose, which is the recommended method for ensuring a consistent environment and reliable database connectivity.

## Prerequisites

Ensure the following tools are installed on your system:

1. **Docker Desktop**: Required for building and running containers.
    

## 1. Environment Configuration

### A. Create the .env file (Template)

You must create a local environment file in the root of the project directory. This file is loaded by Docker Compose and used to configure both the MySQL service and the Frontend application.

Create a file named **`.env`** in the main folder of the project and copy the following template into it.

```
# -------------------------------
# MySQL Container Initialization
# These variables configure the MySQL server on first run.
# -------------------------------
# NOTE: Using 'rootroot' as a default password for ease of use (this can be changed to whatever as this is what the docker will set the account up on the SQL server)
MYSQL_ROOT_PASSWORD=rootroot
MYSQL_ROOT_HOST=%
MYSQL_DATABASE=seng513project

# -------------------------------
# Frontend App DB Connection Config
# -------------------------------
# CRITICAL: DB_HOST MUST be set to the service name 'db' 
# for the application to connect within the Docker network.
DB_HOST=db
DB_USER=root
DB_PASS=rootroot
DB_NAME=seng513project
DB_PORT=3306

# -------------------------------
# Application Secrets
# -------------------------------
JWT_SECRET=a_strong_secret_for_jwt_tokens
CSRF_SECRET=a_strong_secret_for_csrf_protection
```

## 2. Docker Compose Run: Sequential Setup

This is the mandatory three-step process to ensure the database is fully initialized, the schema is created, and data is populated.

### A. Build and Start Services

This command builds the frontend application and starts both the `db` (MySQL) and `frontend` services in detached mode.

```
docker compose up --build -d
```

**IMPORTANT:** Wait approximately **10-20 seconds** after running this command. The MySQL container needs time to fully initialize and start listening on its port before the setup scripts can connect.

### B. Initialize Database Schema

Once the services are running, execute the setup script **inside the `frontend` container** to connect to the MySQL container and create the database schema (tables).

```
docker compose exec frontend node scripts/DatabaseSetup.js
```

### C. Populate Database with Data

After the schema is ready, execute the population script **inside the `frontend` container** to insert initial seed data.

```
docker compose exec frontend node scripts/PopulateDB.js
```

### D. Access the Application

The application is now fully running and accessible at: **`http://localhost:3000`**

## 3. Shutdown and Cleanup

To stop and remove the containers, networks, and volumes (recommended to clean up disk space):

```
docker compose down -v
```
