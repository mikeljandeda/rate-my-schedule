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

async function runRemoveFriendTest() {
    // --- Define Test Users ---
    // These users MUST exist in your 'User' and 'Client' tables for the test to succeed.
    const userA = "root1"; // Follower/Unfollower
    const userB = "root2"; // Followed/Unfollowed
    const nonExistentUsername = "ghostUser";
    
    console.log(`\n--- Starting RemoveFriend_Client Test Suite ---`);
    console.log(`Follower: ${userA}, Followed: ${userB}`);

    try {
        // --- PRE-TEST SETUP: Ensure a relationship exists for removal ---
        console.log('\n[SETUP] Ensuring clean slate and creating A -> B relationship...');
        
        // 1. Clean up any existing relationship between A and B
        // (We call RemoveFriend_Client, expecting it to return true/false, just to ensure removal)
        await DB.RemoveFriend_Client(userA, userB);
        
        // 2. Establish the relationship A -> B for the first test
        const setupSuccess = await DB.AddFriend_Client(userA, userB);
        if (!setupSuccess) {
            throw new Error(`Setup failed: Could not establish follow relationship A -> B.`);
        }
        console.log(`[SETUP] A -> B relationship successfully established.`);


        // --- Test 1: Successful Unfollow ---
        console.log('\n[TEST 1] Testing successful removal (A unfollows B)...');
        const success1 = await DB.RemoveFriend_Client(userA, userB);
        
        if (success1) {
            console.log(`\n✅ Success: A -> B relationship successfully removed.`);
        } else {
            console.error(`\n❌ Failed: Unfollow attempt returned false.`);
        }
        
        // --- Test 2: Unfollow When Relationship Doesn't Exist ---
        console.log('\n[TEST 2] Testing unfollow of non-existent relationship (A unfollows B again)...');
        const success2 = await DB.RemoveFriend_Client(userA, userB);

        if (success2) {
             console.log(`\n✅ Success: Unfollow of non-existent relationship correctly returned true.`);
        } else {
            console.error(`\n❌ Failed: Unfollow of non-existent relationship incorrectly returned false.`);
        }

        // --- Test 3: Attempting Unfollow with Non-Existent User ---
        console.log(`\n[TEST 3] Testing unfollow attempt with non-existent user (${nonExistentUsername})...`);
        const success3 = await DB.RemoveFriend_Client(userA, nonExistentUsername);

        if (success3 === false) {
             console.log(`\n✅ Success: Invalid unfollow attempt (non-existent user) correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Invalid unfollow attempt returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- FINAL CLEANUP: Close the Connection Pool ---
        // Accessing the default export (the pool) when using 'import * as DB'
        console.log('\nClosing database connection pool...');
        // Ensure final cleanup in case the test failed early (e.g., test 1 failed to remove)
        await DB.RemoveFriend_Client(userA, userB); 
        
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

/**
 * Executes the GetFriends_Client function for specific test users and prints the results.
 * This test assumes necessary test users and relationships exist in the database.
 */
async function runGetFriendsTest() {
    // --- Define Test Users ---
    const userA = "root1"; // User expected to have friends (B)
    const nonExistentUsername = "ghostUser"; // User that should not exist
    
    console.log(`\n--- Starting GetFriends_Client Execution Test ---`);

    // --- Execution 1: Test User A ---
    console.log(`\n[EXECUTION 1] Attempting to retrieve friends (following) list for: ${userA}`);
    try {
        const results = await DB.GetFriends_Client(userA);
        
        console.log(`✅ Results for ${userA}:`);
        if (results.length > 0) {
            console.log(`  User A is following: [${results.join(', ')}]`);
        } else {
            console.log(`  User A is not currently following anyone.`);
        }
        
    } catch (error) {
        console.error(`❌ ERROR: Function call for ${userA} failed: ${error.message}`);
    }
    
    // --- Execution 2: Non-Existent User ---
    console.log(`\n[EXECUTION 2] Attempting to retrieve friends list for non-existent user: ${nonExistentUsername}`);
    try {
        const results = await DB.GetFriends_Client(nonExistentUsername);
        
        console.log(`✅ Results for ${nonExistentUsername}:`);
        if (results.length === 0) {
            console.log(`  Correctly returned an empty list (User not found).`);
        } else {
            console.log(`  Unexpected results for ghost user: [${results.join(', ')}]`);
        }
        
    } catch (error) {
        console.error(`❌ ERROR: Function call for ${nonExistentUsername} failed: ${error.message}`);
    }

    // --- CLEANUP ---
    try {
        // CRITICAL: Ensure the pool is closed
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    } catch (e) {
        console.error('Error during final pool closure:', e.message);
    }
}


/**
 * Test the getAllSchedules function
 */
async function testGetAllSchedules() {
  try {
    const schedules = await DB.getAllSchedules();
    console.log("Fetched schedules:", JSON.stringify(schedules, null, 2));
  } catch (error) {
    console.error("Error running getAllSchedules test:", error);
  } finally{
    await DB.default.end();
  }
}




// Execute the test function
//runAddFriendTest();
//runSearchTest()
//runRemoveFriendTest();
// runGetFriendsTest();
testGetAllSchedules();