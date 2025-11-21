# Database Schema and Seeding Script Instructions


## Requirements:
This section covers the requiremenets needed to successfully setup the database schema and populate the database tables with the initial data needed to run the web based app. However, this requirements does not solely cover the entire dependencies needed to run the full app. The scope is just limited to setting the database tables and its relation, alongside with some initial data.

### Required Dependencies & Environment:
- MySQL Server
    - Local or;
    - Over the Cloud
- Node Javascript Engine 
    - Installed Locally
- Javascript Libraries:
    - mysql2

### Required Source Code and Scripts:
- lib/db.js
- scripts/DatabaseSetup.js
- scripts/PopulateDB.js

### Recommended Project Structure
It is recommended to structure the project folder as follows:
```md
.
├── Frontend
│   ├── lib
│   │   ├── ......
│   │   ├── db.js
│   │   └── ......
│   ├── public
│   ├── scripts
│   │   ├── ......
│   │   ├── DatabaseSetup.js
│   │   ├── PopulateDB.js
│   │   └── ......
│   ├── src
├── backend-conceptual
└── backend-django

```

## Instructions & Guide on Running The Scripts
This section guides you through the steps and scripts required to set up the database schema and populate the tables with initial data.

### Pre-script Execution
Before running the scripts, the required environment variables must be configured manually, including:
- The MySQL Database, 
- Database connector variables within the scripts

#### MySQL Database
Access your MySQL server and create a database named seng513project. You can do this using the following command:
```sql
CREATE DATABASE seng513project;
```
#### Scripts Variables
Open the db.js file inside the lib folder and update the following variables:

```javascript
// lib/db.js
...
// Create a connection pool
const db = mysql.createPool({
  host: 'YourDBAddress' // Change it to your MySQL server address
  user: 'yourDBUsername', //Change it to your MySQL username
  password: 'YourDBPassword', //Change it to your MySQL Password
  database: 'seng513project',
  port: 3306,             // default MySQL port
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
...

```
You can set the variable values using environment variables, or for simplicity, you may directly insert your database credentials into the script (though this is not recommended).

After updating the variables in lib/db.js, open DatabaseSetup.js inside the scripts folder and update the following variables:

```javascript
// scripts/DatabaseSetup.js
...
// ---------- CONFIGURE YOUR MYSQL LOGIN HERE ----------
const HOST = 'YourDBAddress'; // Change it to your MySQL server address
const USER = 'YourDBUsername'; //Change it to your MySQL username
const PASSWORD = 'YourDBPassword'; //Change it to your MySQL Password
const DB_NAME = 'seng513project';
...

```

Similarly, you can set the variable values using environment variables, or for simplicity, directly insert your database credentials into the script (though this is not recommended).

### Script Execution
Follow the steps below after completing everything in the Pre-Script Execution section.

1. Navigate your terminal to the `Frontend` directory 
2. Setup the database schema by running the `DatabaseSetup.js` script inside the scripts folder.
3. Populate the database tables with initial data by running the `PopulateDB.js` script inside the scripts folder.

You can run DatabaseSetup.js using the following command:
```shell
node scripts/DatabaseSetup.js
```
You can run the PopulateDB.js script using the following command:
```shell
node scripts/PopulateDB.js
```

## Dependencies and Environment Resources
You can install the required dependencies and environment from the following resources:

### MySQL Server Download Link:
[Download MySQL here](https://dev.mysql.com/downloads/mysql/8.0.html)

### Node Javascript Engine Download Link:
[Download Node Javascript Engine here](https://nodejs.org/en/download)

## Author(s)
### SENG 513 Group 8 Members:
- **Tan Michael Olsen** – UCID: 30226343
- **Ryan Luu** - UCID: 30195619
- **Rydon Li Chit Khim** - UCID: 30229665
- **Victor Phan** - UCID: 30211218
- **Mikeljan Deda** - UCID: 30229601
