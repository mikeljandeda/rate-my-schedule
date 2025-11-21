import * as DB from  '../lib/db.js'; 

/**
 * Executes the database search and ensures the connection pool is closed.
 */
async function runSearchTest() {
    const searchKeyword = "J";
    let SearchUserName = [];

    try {
        console.log(`Starting search for username: "%${searchKeyword}%"...`);
        
        // Accessing the named export function:
        SearchUserName = await DB.searchUsersByUsername_Client(searchKeyword);
        
        console.log('\n✅ Search completed successfully. Results:');
        console.log(SearchUserName);

    } catch (error) {
        console.error('❌ An error occurred during the search:', error.message);
    } finally {
        // 🚨 CRITICAL FIX: To get the default export (the connection pool)
        // when using 'import * as DB', you must access DB.default.
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

runSearchTest();