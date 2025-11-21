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

async function runAddFriendTest() {
    // --- Define Test Users ---
    // These users MUST exist in your 'User' and 'Client' tables for the test to succeed.
    const followerUsername = "root1";
    const followedUsername = "root2";
    const nonExistentUsername = "ghostUser";
    
    console.log(`Starting test: ${followerUsername} attempts to follow ${followedUsername}`);

    try {
        // --- Test 1: Successful Follow ---
        console.log('\n[TEST 1] Testing successful follow...');
        const success1 = await DB.AddFriend_Client(followerUsername, followedUsername);
        
        if (success1) {
            console.log(`\n✅ Success: ${followerUsername} is now following ${followedUsername}.`);
        } else {
            console.error(`\n❌ Failed: Follow attempt returned false.`);
        }
        
        // --- Test 2: Attempting Duplicate Follow (Should succeed and return true) ---
        console.log('\n[TEST 2] Testing duplicate follow attempt (should return true)...');
        const success2 = await DB.AddFriend_Client(followerUsername, followedUsername);

        if (success2) {
             console.log(`\n✅ Success: Duplicate follow attempt correctly returned true (relationship already exists).`);
        } else {
            console.error(`\n❌ Failed: Duplicate follow attempt incorrectly returned false.`);
        }

        // --- Test 3: Attempting Follow with Non-Existent User (Should fail and return false) ---
        console.log(`\n[TEST 3] Testing follow attempt with non-existent user (${nonExistentUsername})...`);
        const success3 = await DB.AddFriend_Client(followerUsername, nonExistentUsername);

        if (success3 === false) {
             console.log(`\n✅ Success: Invalid follow attempt correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Invalid follow attempt incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLEANUP: Close the Connection Pool ---
        // Accessing the default export (the pool) when using 'import * as DB'
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

// Execute the test function
runAddFriendTest();
//runSearchTest()