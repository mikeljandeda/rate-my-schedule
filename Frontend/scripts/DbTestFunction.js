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
 * Test the updateUserDetails function
 */
async function testUpdateAccountDetails() {
  const oldEmail = "jane@ucalgary.ca";
  const newUsername = "janeUpdated";
  const newEmail = "newJane@ucalgary.com";
  const newFullname = "Jane Updatedoe";

  console.log("Running updateAccountDetails() test...\n");

  try {
    const result = await DB.updateAccountDetails(
      oldEmail,
      newUsername,
      newEmail,
      newFullname
    );

    console.log("Result returned from updateAccountDetails():", result);

    console.log("\nParameters used:");
    console.log(JSON.stringify({
      oldEmail,
      newUsername,
      newEmail,
      newFullname
    }, null, 2));

  } catch (error) {
    console.error("ERROR running updateAccountDetails() test:", error);
  } finally {
    try {
      await DB.default.end();
      console.log("\nDatabase pool closed. Test complete.");
    } catch (closeErr) {
      console.error("Error closing DB pool:", closeErr);
    }
  }
}



/**
 * Test the getAllSchedules function
 */
async function testGetAllSchedules() {
  try {
    console.log("Running getAllSchedules() test...\n");

    const schedules = await DB.getAllSchedules(); // test email: jane@ucalgary.ca

    // Pretty-print the schedules with 2-space indentation
    console.log("Fetched schedules:\n", JSON.stringify(schedules, null, 2));

    // Optional: log summary
    console.log(`\nTotal schedules fetched: ${schedules.length}`);
  } catch (error) {
    console.error("ERROR running getAllSchedules() test:", error);
  } finally {
    try {
      // Close the pool so Node exits cleanly
      await DB.default.end();
      console.log("\nDatabase pool closed. Test complete.");
    } catch (closeErr) {
      console.error("Error closing DB pool:", closeErr);
    }
  }

}

/**
 * Test the addComment_Client function.
 * Assumes the Schedule IDs 1, 2, 3 exist from the PopulateDB script.
 */
async function runAddCommentTest() {
    // --- Define Test Data ---
    const reviewerUsername = "jdoe"; // Jane Doe (user_email: jane@ucalgary.ca)
    const validScheduleId = 2;       // John's schedule (schedule_id: 2)
    const invalidScheduleId = 999;
    const nonExistentUsername = "ghostUser";
    
    console.log(`\n--- Starting AddComment_Client Test Suite (Updated Schema) ---`);

    try {
        // --- Test 1: Successful Review (Check for returned ID) ---
        console.log('\n[TEST 1] Testing successful review insertion...');
        const newReviewId = await DB.addComment_Client(
            reviewerUsername, 
            5,          // workload_ratings
            4,          // difficulty_ratings
            validScheduleId, 
            "This is a test comment to check if function returns id properly"
        );
        
        // **MODIFIED CHECK:** Check if the result is a number (the Review ID)
        if (typeof newReviewId === 'number' && newReviewId > 0) {
            console.log(`\n✅ Success: Review inserted successfully. Returned ID: ${newReviewId}`);
        } else {
            // Log the actual returned value if it failed
            console.error(`\n❌ Failed: Successful review attempt returned: ${newReviewId} (Expected a positive number).`);
        }
        
        // --- Test 2: Failure - Invalid Schedule ID (Check for false) ---
        console.log(`\n[TEST 2] Testing failure with non-existent schedule ID (${invalidScheduleId})...`);
        const result2 = await DB.addComment_Client(
            reviewerUsername, 
            3, 
            3, 
            invalidScheduleId, 
            "This review should fail due to bad Schedule ID."
        );

        // Check if the result is strictly 'false'
        if (result2 === false) {
             console.log(`\n✅ Success: Invalid Schedule ID correctly returned false (Foreign Key violation).`);
        } else {
            console.error(`\n❌ Failed: Invalid Schedule ID incorrectly returned: ${result2} (Expected false).`);
        }

        // --- Test 3: Failure - Non-Existent User (Check for false) ---
        console.log(`\n[TEST 3] Testing failure with non-existent user (${nonExistentUsername})...`);
        const result3 = await DB.addComment_Client(
            nonExistentUsername, 
            1, 
            1, 
            validScheduleId, 
            "This review should fail because the user doesn't exist."
        );

        // Check if the result is strictly 'false'
        if (result3 === false) {
             console.log(`\n✅ Success: Non-existent user correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent user incorrectly returned: ${result3} (Expected false).`);
        }

        // --- Test 4: Failure - Missing Rating Data (Testing workload as null) ---
        console.log(`\n[TEST 4] Testing failure with missing workload_ratings (null)...`);
        const result4 = await DB.addComment_Client(
            reviewerUsername, 
            null, // Missing workload rating
            2, 
            validScheduleId, 
            "This review should fail due to missing rating."
        );

        // Check if the result is strictly 'false'
        if (result4 === false) {
             console.log(`\n✅ Success: Missing rating data (workload) correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Missing rating data incorrectly returned: ${result4} (Expected false).`);
        }
        


    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- FINAL CLEANUP: Close the Connection Pool ---
        console.log('\nClosing database connection pool...');
        // Note: The original code used DB.default.end(), assuming default export.
        // Assuming your DB setup uses `db` as the imported connection pool object,
        // use the correct object to call `end()`.
        if (DB.default) {
            await DB.default.end();
        } else {
            // Fallback if the export structure is different
            console.error('Could not find default export for DB to close connection pool.');
        }
        console.log('Connection pool closed. Process will now exit.');
    }
}

async function runResetFlagCommentTest() {
    
    // --- Define Test Data ---
    const reviewIdToFlag = 8;        // Test ID for successful reset
    const reviewIdToReReset = 9;     // Test ID for idempotent reset
    const reviewIdToFail = 11;       // Test ID for failure check (if we can unflag it)
    const nonExistentReviewId = 999;
    
    console.log(`\n--- Starting resetFlagComment_Admin Test Suite (Zero SQL) ---`);

    try {
        // 1. --- SETUP: FLAG REVIEWS THAT NEED TO BE RESET ---
        // We use the application function being tested to set the required state (FLAGGED).
        // If these functions fail, the subsequent reset tests may be unreliable, but we proceed.
        console.log(`\n[SETUP] Flagging Review IDs ${reviewIdToFlag}, ${reviewIdToReReset}, and ${reviewIdToFail} using DB.setFlagComment_Client...`);
        
        let setupFlagSuccess1 = await DB.setFlagComment_Client(reviewIdToFlag);
        let setupFlagSuccess2 = await DB.setFlagComment_Client(reviewIdToReReset);
        let setupFlagSuccess3 = await DB.setFlagComment_Client(reviewIdToFail);
        
        if (!setupFlagSuccess1 || !setupFlagSuccess2 || !setupFlagSuccess3) {
            console.warn(`⚠️ Warning: Failed to set initial FLAGGED state for all reviews. Tests may be unreliable.`);
        } else {
             console.log(`[SETUP] All target reviews successfully flagged.`);
        }
        
        
        // --- Test 1: Successful Flag Reset (Review 8) ---
        console.log(`\n[TEST 1] Testing successful flag reset of Review ID ${reviewIdToFlag} (Should succeed)...`);
        const success1 = await DB.resetFlagComment_Admin(reviewIdToFlag);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Review ID ${reviewIdToFlag} flag successfully reset.`);
        } else {
            console.error(`\n❌ Failed: Flag reset attempt returned false.`);
        }
        
        // --- Test 2: Idempotent Reset (Review 9: Resetting an already reset review) ---
        // We run the reset twice on the same review. The second call should still return true.
        console.log(`\n[TEST 2a] Flagging Review ID ${reviewIdToReReset} again to ensure it's flagged...`);
        await DB.setFlagComment_Client(reviewIdToReReset); // Re-flagging
        
        console.log(`\n[TEST 2b] Attempting first reset of Review ID ${reviewIdToReReset}...`);
        await DB.resetFlagComment_Admin(reviewIdToReReset);
        
        console.log(`\n[TEST 2c] Attempting idempotent reset of Review ID ${reviewIdToReReset} (Should succeed)...`);
        const success2 = await DB.resetFlagComment_Admin(reviewIdToReReset);

        if (success2 === true) {
             console.log(`\n✅ Success: Idempotent reset correctly returned true.`);
        } else {
            console.error(`\n❌ Failed: Idempotent reset incorrectly returned false.`);
        }

        // --- Test 3: Failure - Non-Existent Review ID ---
        console.log(`\n[TEST 3] Testing failure with non-existent review ID (${nonExistentReviewId}) (Should fail)...`);
        const success3 = await DB.resetFlagComment_Admin(nonExistentReviewId);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent ID correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent ID incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null/Invalid Input ---
        console.log(`\n[TEST 4] Testing failure with null input (Should fail)...`);
        const success4 = await DB.resetFlagComment_Admin(null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned true.`);
        }
        
        // --- Test 5: Final Check (Review 11): Resetting a flagged review ---
        console.log(`\n[TEST 5] Testing successful reset of Review ID ${reviewIdToFail} (Should succeed)...`);
        const success5 = await DB.resetFlagComment_Admin(reviewIdToFail);

        if (success5 === true) {
             console.log(`\n✅ Success: Review ID ${reviewIdToFail} flag successfully reset.`);
        } else {
            console.error(`\n❌ Failed: Final reset failed and returned false.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

async function runRemoveCommentTest() {
    
    // --- Define Test Data ---
    const reviewIdToDelete = 11; // Targeted for deletion, as per user request
    const reviewIdForIdempotent = 9; // Targeted for setup/failure (if needed)
    const nonExistentReviewId = 999;
    
    console.log(`\n--- Starting removeComment_Admin Test Suite (Zero SQL, Destructive) ---`);
    console.log(`\n⚠️ WARNING: This test will PERMANENTLY DELETE Review ID ${reviewIdToDelete} from your database.`);
    
    try {
        // --- Test 1: Successful Deletion (ID 11) ---
        console.log(`\n[TEST 1] Testing successful removal of Review ID ${reviewIdToDelete}...`);
        const success1 = await DB.removeComment_Admin(reviewIdToDelete);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Review ID ${reviewIdToDelete} successfully removed.`);
        } else {
            console.error(`\n❌ Failed: Deletion attempt returned false. (This may mean ID ${reviewIdToDelete} was already deleted or never existed).`);
        }
        
        // --- Test 2: Idempotent Deletion (Trying to delete the same ID again) ---
        console.log(`\n[TEST 2] Testing idempotent deletion of Review ID ${reviewIdToDelete} (Should fail and return false)...`);
        // Since the review was deleted in Test 1, this should fail.
        const success2 = await DB.removeComment_Admin(reviewIdToDelete);

        if (success2 === false) {
             console.log(`\n✅ Success: Attempt to delete non-existent ID correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Idempotent deletion incorrectly returned true.`);
        }

        // --- Test 3: Failure - Non-Existent Review ID ---
        console.log(`\n[TEST 3] Testing failure with non-existent review ID (${nonExistentReviewId}) (Should fail and return false)...`);
        const success3 = await DB.removeComment_Admin(nonExistentReviewId);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent ID correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent ID incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null/Invalid Input ---
        console.log(`\n[TEST 4] Testing failure with null input (Should fail and return false)...`);
        const success4 = await DB.removeComment_Admin(null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned true.`);
        }
        
        // --- Test 5: Deleting another existing ID (ID 9) ---
        console.log(`\n[TEST 5] Testing removal of Review ID ${reviewIdForIdempotent}...`);
        const success5 = await DB.removeComment_Admin(reviewIdForIdempotent);

        if (success5 === true) {
             console.log(`\n✅ Success: Review ID ${reviewIdForIdempotent} successfully removed.`);
        } else {
            console.error(`\n❌ Failed: Deletion of ID ${reviewIdForIdempotent} returned false.`);
        }


    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

async function runDeleteAccountTest() {
    
    // --- Define Test Data ---
    const usernameToDelete = 'root'; 
    const nonExistentUsername = 'ghost_user_999';
    
    console.log(`\n--- Starting deleteAccount_Client_Settings Test Suite (Zero SQL) ---`); // <-- Name updated here
    console.log(`\n⚠️ WARNING: This test will attempt to PERMANENTLY DELETE the account for '${usernameToDelete}'.`);
    
    try {
        // --- Test 1: Successful Account Deletion ---
        console.log(`\n[TEST 1] Testing successful removal of account for username '${usernameToDelete}'...`);
        const success1 = await DB.deleteAccount_Client_Settings(usernameToDelete); // <-- Function call updated
        
        if (success1 === true) {
            console.log(`\n✅ Success: Account for '${usernameToDelete}' successfully removed.`);
        } else {
            console.error(`\n❌ Failed: Deletion attempt returned false. (The account may not have existed initially, or the GetUserEmailByUsername failed).`);
        }
        
        // --- Test 2: Idempotent Deletion (Trying to delete the same account again) ---
        console.log(`\n[TEST 2] Testing idempotent deletion of username '${usernameToDelete}' (Should fail and return false)...`);
        const success2 = await DB.deleteAccount_Client_Settings(usernameToDelete); // <-- Function call updated

        if (success2 === false) {
             console.log(`\n✅ Success: Attempt to delete non-existent account correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Idempotent deletion incorrectly returned true.`);
        }

        // --- Test 3: Failure - Non-Existent Username ---
        console.log(`\n[TEST 3] Testing failure with non-existent username (${nonExistentUsername}) (Should fail and return false)...`);
        const success3 = await DB.deleteAccount_Client_Settings(nonExistentUsername); // <-- Function call updated

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent username correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent username incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null/Invalid Input ---
        console.log(`\n[TEST 4] Testing failure with null input (Should fail and return false)...`);
        const success4 = await DB.deleteAccount_Client_Settings(null); // <-- Function call updated

        if (success4 === false) {
             console.log(`\n✅ Success: Null input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

// IMPORTANT: This test assumes the existence of:
// 1. A pre-existing user with the username 'root'.
// 2. A globally available function `GetUserEmailByUsername(username)` that returns the associated email.
// 3. A globally available function `hashPassword(password)` that securely hashes the password.

async function runUpdatePasswordTest() {
    
    // --- Define Test Data ---
    const usernameToUpdate = 'root'; 
    const newPassword1 = 'MySecureNewPassword123';
    const newPassword2 = 'rootroot';
    const nonExistentUsername = 'fake_user_not_in_db';
    
    console.log(`\n--- Starting updatePassword_Client_Settings Test Suite (Zero SQL) ---`);

    try {
        // --- Test 1: Successful Password Update ---
        console.log(`\n[TEST 1] Testing successful password update for username '${usernameToUpdate}'...`);
        
        const success1 = await DB.updatePassword_Client_Settings(usernameToUpdate, newPassword1);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Password successfully updated (Expected return value).`);
        } else {
            console.error(`\n❌ Failed: Password update attempt returned false. (Check if '${usernameToUpdate}' exists and GetUserEmailByUsername works).`);
        }
        
        // --- Test 2: Successful Password Update (Changing it again) ---
        // This confirms the function can be called multiple times successfully.
        console.log(`\n[TEST 2] Testing a second successful password update for username '${usernameToUpdate}'...`);

        const success2 = await DB.updatePassword_Client_Settings(usernameToUpdate, newPassword2);

        if (success2 === true) {
             console.log(`\n✅ Success: Second password update correctly returned true.`);
        } else {
            console.error(`\n❌ Failed: Second password update incorrectly returned false.`);
        }

        // --- Test 3: Failure - Non-Existent Username ---
        console.log(`\n[TEST 3] Testing failure with non-existent username (${nonExistentUsername}) (Should fail)...`);
        
        const success3 = await DB.updatePassword_Client_Settings(nonExistentUsername, newPassword1);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent username correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent username incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null Password Input ---
        console.log(`\n[TEST 4] Testing failure with null password input (Should fail)...`);
        
        const success4 = await DB.updatePassword_Client_Settings(usernameToUpdate, null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null password input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null password input incorrectly returned true.`);
        }

        // --- Test 5: Failure - Null Username Input ---
        console.log(`\n[TEST 5] Testing failure with null username input (Should fail)...`);
        
        const success5 = await DB.updatePassword_Client_Settings(null, newPassword1);

        if (success5 === false) {
             console.log(`\n✅ Success: Null username input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null username input incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

async function runVerifyCurrentPasswordTest() {
    
    // --- Define Test Data ---
    const username = 'root'; 
    const correctPassword = 'root'; // The correct password, as per your request
    const wrongPassword = 'not_the_root_password';
    const nonExistentUsername = 'phantom_user';
    
    console.log(`\n--- Starting verifyCurrentPassword Test Suite (Zero SQL) ---`);

    try {
        // 1. --- SETUP: SET A KNOWN PASSWORD STATE ---
        // We use an existing function to ensure the password is known BEFORE verification.
        console.log(`\n[SETUP] Setting password for user '${username}' to '${correctPassword}'...`);
        
        const setupSuccess = await DB.updatePassword_Client_Settings(username, correctPassword);
        
        if (!setupSuccess) {
            console.error(`❌ CRITICAL SETUP FAILED: Could not set initial password for '${username}'. Cannot run verification tests.`);
            return;
        }
        console.log(`[SETUP] Password set successfully.`);

        // --- Test 1: Successful Verification (Correct Password) ---
        console.log(`\n[TEST 1] Testing successful verification with correct password ('${correctPassword}')...`);
        const success1 = await DB.verifyCurrentPassword_Client_Settings(username, correctPassword);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Correct password verified.`);
        } else {
            console.error(`\n❌ Failed: Correct password returned false. (Check hashing and comparison logic).`);
        }
        
        // --- Test 2: Failed Verification (Wrong Password) ---
        console.log(`\n[TEST 2] Testing failed verification with wrong password ('${wrongPassword}')...`);
        const success2 = await DB.verifyCurrentPassword_Client_Settings(username, wrongPassword);

        if (success2 === false) {
             console.log(`\n✅ Success: Wrong password correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Wrong password incorrectly returned true.`);
        }

        // --- Test 3: Failure - Non-Existent Username ---
        console.log(`\n[TEST 3] Testing failure with non-existent username (${nonExistentUsername})...`);
        const success3 = await DB.verifyCurrentPassword_Client_Settings(nonExistentUsername, correctPassword);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent username correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent username incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null Password Input ---
        console.log(`\n[TEST 4] Testing failure with null password input...`);
        const success4 = await DB.verifyCurrentPassword_Client_Settings(username, null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null password input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null password input incorrectly returned true.`);
        }

        // --- Test 5: Failure - Null Username Input ---
        console.log(`\n[TEST 5] Testing failure with null username input...`);
        const success5 = await DB.verifyCurrentPassword_Client_Settings(null, correctPassword);

        if (success5 === false) {
             console.log(`\n✅ Success: Null username input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null username input incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}
async function runCheckIfAdminTest() {
    
    // --- Define Test Data ---
    const adminEmail = 'admin1@ucalgary.ca'; // Expected to be an Admin
    const clientEmail = 'jane@ucalgary.ca';  // Expected to be a Client (Non-Admin)
    const nonExistentEmail = 'ghost@ucalgary.ca'; // Expected to be neither
    
    console.log(`\n--- Starting cehckIfAdmin Test Suite (Zero SQL) ---`);

    try {
        // --- Test 1: Successful Admin Verification ---
        console.log(`\n[TEST 1] Testing successful verification for known admin email (${adminEmail})...`);
        const success1 = await DB.checkIfAdmin_Admin(adminEmail);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Admin email correctly returned true.`);
        } else {
            console.error(`\n❌ Failed: Admin email incorrectly returned false.`);
        }
        
        // --- Test 2: Failure - Non-Admin/Client Email ---
        console.log(`\n[TEST 2] Testing verification for known client email (${clientEmail})...`);
        const success2 = await DB.checkIfAdmin_Admin(clientEmail);

        if (success2 === false) {
             console.log(`\n✅ Success: Client email correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Client email incorrectly returned true (Check database setup).`);
        }

        // --- Test 3: Failure - Non-Existent Email ---
        console.log(`\n[TEST 3] Testing failure with non-existent email (${nonExistentEmail})...`);
        const success3 = await DB.checkIfAdmin_Admin(nonExistentEmail);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent email correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent email incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null Input ---
        console.log(`\n[TEST 4] Testing failure with null input...`);
        const success4 = await DB.checkIfAdmin_Admin(null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

async function runGetFullNameByEmailTest() {
    
    // --- Define Test Data (Based on assumed seeded data) ---
    const knownClientEmail = 'jane@ucalgary.ca';  // Expected full name: Jane Doe
    const knownAdminEmail = 'admin1@ucalgary.ca';  // Expected full name: Admin One
    const nonExistentEmail = 'missing@ucalgary.ca'; // Expected result: null
    
    // NOTE: This test relies on the full names matching the seeding script.
    const expectedJaneName = 'Jane Doe';
    const expectedAdminName = 'Admin One';
    
    console.log(`\n--- Starting getFullNameByEmail Test Suite (Zero SQL) ---`);

    try {
        // --- Test 1: Successful Retrieval for Client Email ---
        console.log(`\n[TEST 1] Testing successful retrieval for known client email (${knownClientEmail})...`);
        const fullName1 = await DB.getFullNameByEmail(knownClientEmail);
        
        if (fullName1 === expectedJaneName) {
            console.log(`\n✅ Success: Retrieved name '${fullName1}' matches expected name.`);
        } else {
            console.error(`\n❌ Failed: Retrieved name '${fullName1}' did not match expected name '${expectedJaneName}'.`);
        }
        
        // --- Test 2: Successful Retrieval for Admin Email ---
        console.log(`\n[TEST 2] Testing successful retrieval for known admin email (${knownAdminEmail})...`);
        const fullName2 = await DB.getFullNameByEmail(knownAdminEmail);

        if (fullName2 === expectedAdminName) {
             console.log(`\n✅ Success: Retrieved name '${fullName2}' matches expected name.`);
        } else {
            console.error(`\n❌ Failed: Retrieved name '${fullName2}' did not match expected name '${expectedAdminName}'.`);
        }

        // --- Test 3: Failure - Non-Existent Email ---
        console.log(`\n[TEST 3] Testing failure with non-existent email (${nonExistentEmail})...`);
        const fullName3 = await DB.getFullNameByEmail(nonExistentEmail);

        if (fullName3 === null) {
             console.log(`\n✅ Success: Non-existent email correctly returned null.`);
        } else {
            console.error(`\n❌ Failed: Non-existent email incorrectly returned '${fullName3}'.`);
        }

        // --- Test 4: Failure - Null Input ---
        console.log(`\n[TEST 4] Testing failure with null input...`);
        const fullName4 = await DB.getFullNameByEmail(null);

        if (fullName4 === null) {
             console.log(`\n✅ Success: Null input correctly returned null.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned '${fullName4}'.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

/**
 * Test the setFlagComment_Client function.
 * This test inserts a new dummy review if necessary, and ensures its flag is reset 
 * to FALSE before the flagging test runs, maintaining data integrity without deletion.
 */
async function runSetFlagCommentTest() {
    let dummyReviewId;
    
    // --- Define Test Data ---
    const reviewerUsername = 'jdoe'; 
    const validScheduleId = 1;      
    const reviewToFlagForTest2 = 3; 
    const nonExistentReviewId = 999;
    
    console.log(`\n--- Starting setFlagComment_Client Test Suite (Strict Isolation) ---`);

    try {
        // 1. --- SETUP: INSERT UNFLAGGED DUMMY REVIEW ---
        console.log('\n[SETUP] Inserting a fresh dummy review using DB.addComment_Client...');
        
        const initialSuccess = await DB.addComment_Client(
            reviewerUsername, 
            1, 1, 
            validScheduleId, 
            'Dummy review for flagging test.'
        );

        if (!initialSuccess) {
            console.error("❌ Failed to insert dummy review. Cannot proceed with tests.");
            return;
        }

        // --- NECESSARY EXCEPTION: RETRIEVE ID FOR TESTING (Required since addComment_Client returns boolean) ---
        // This is the only direct SQL call, required to bridge the data flow.
        const [rows] = await DB.default.query(
            `SELECT reviews_id FROM Reviews WHERE comments = ? AND user_email = ? ORDER BY reviews_id DESC LIMIT 1;`,
             ['Dummy review for flagging test.', 'jane@ucalgary.ca']
        );
        dummyReviewId = rows[0]?.reviews_id;

        if (!dummyReviewId) {
             console.error("❌ Failed to retrieve the ID of the newly inserted dummy review. Cannot proceed.");
             return;
        }
        console.log(`[SETUP] Inserted Dummy Review successfully with ID: ${dummyReviewId}`);


        // 2. --- SETUP: PRE-FLAG FOR IDEMPOTENCY TEST (Test 2) ---
        // We use the function being tested to set the required state.
        console.log(`[SETUP] Pre-flagging Review ID ${reviewToFlagForTest2} using DB.setFlagComment_Client...`);
        const preFlagSuccess = await DB.setFlagComment_Client(reviewToFlagForTest2);
        
        if (!preFlagSuccess) {
            console.warn(`⚠️ Warning: Could not pre-flag review ID ${reviewToFlagForTest2}. Test 2 may fail unexpectedly.`);
        }
        
        
        // --- Test 1: Successful Flagging of a Fresh (Unflagged) Review ---
        console.log(`\n[TEST 1] Testing successful flagging of Dummy Review ID ${dummyReviewId}...`);
        // The dummy review is guaranteed to be unflagged (default insertion state).
        const success1 = await DB.setFlagComment_Client(dummyReviewId);
        
        if (success1 === true) {
            console.log(`\n✅ Success: Dummy Review ID ${dummyReviewId} successfully flagged.`);
        } else {
            console.error(`\n❌ Failed: Dummy Review flagging attempt returned false.`);
        }
        
        // --- Test 2: Idempotent Flagging (Already Flagged Review) ---
        console.log(`\n[TEST 2] Testing flagging of already flagged review ID ${reviewToFlagForTest2}...`);
        // We rely on the success of the setup step above to ensure this review is flagged.
        const success2 = await DB.setFlagComment_Client(reviewToFlagForTest2);

        if (success2 === true) {
             console.log(`\n✅ Success: Re-flagging correctly returned true (idempotency check passed).`);
        // Note: The original code used DB.default.end(), assuming default export.
        // Assuming your DB setup uses `db` as the imported connection pool object,
        // use the correct object to call `end()`.
        if (DB.default) {
            await DB.default.end();
        } else {
            console.error(`\n❌ Failed: Re-flagging incorrectly returned false.`);
            // Fallback if the export structure is different
            console.error('Could not find default export for DB to close connection pool.');
        }

        // --- Test 3: Failure - Non-Existent Review ID ---
        console.log(`\n[TEST 3] Testing failure with non-existent review ID (${nonExistentReviewId}...`);
        const success3 = await DB.setFlagComment_Client(nonExistentReviewId);

        if (success3 === false) {
             console.log(`\n✅ Success: Non-existent ID correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Non-existent ID incorrectly returned true.`);
        }

        // --- Test 4: Failure - Null/Invalid Input ---
        console.log(`\n[TEST 4] Testing failure with null input...`);
        const success4 = await DB.setFlagComment_Client(null);

        if (success4 === false) {
             console.log(`\n✅ Success: Null input correctly returned false.`);
        } else {
            console.error(`\n❌ Failed: Null input incorrectly returned true.`);
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}
/**
 * Test the getAllFlaggedComment_Admin function in a read-only manner.
 * This test relies entirely on the initial state set by PopulateDB.js 
 * (which flags Review IDs 1, 2, and 3).
 */
async function runGetAllFlaggedCommentTest_ReadOnly() {
    
    console.log(`\n--- Starting getAllFlaggedComment_Admin Test Suite (Read-Only) ---`);

    try {
        // --- Test 1: Successful Retrieval of Flagged Comments ---
        console.log('\n[TEST 1] Attempting to retrieve all flagged comments from current DB state...');
        
        const flaggedReviews = await DB.getAllFlaggedComment_Admin();
        
        // 1. --- VERIFICATION AND OUTPUT ---
        if (flaggedReviews && Array.isArray(flaggedReviews)) {
            
            console.log(`\n✅ Success: Function executed successfully.`);
            console.log(`Expected at least 3 flagged reviews based on seeding script.`);
            console.log(`Actual reviews retrieved: ${flaggedReviews.length}`);
            
            // Check if the expected reviews are returned (based on the original seeding script)
            if (flaggedReviews.length >= 3) {
                 console.log(`\n✅ Data Verification: Retrieved count meets expectation.`);
            } else {
                 console.warn(`\n⚠️ Warning: Retrieved count (${flaggedReviews.length}) is lower than expected (3).`);
            }

            console.log('\n*** RETURN VALUE: Flagged Reviews Data ***');
            console.log(flaggedReviews);
            console.log('*******************************************');
        } else if (flaggedReviews === null) {
            console.error('\n❌ Failed: Function returned Null on execution (Database error suspected).');
        } else {
             console.error('\n❌ Failed: Function did not return an array or failed verification.');
        }

    } catch (error) {
        console.error('❌ A critical error occurred during the test:', error.message);
    } finally {
        // --- CLOSING CONNECTION ---
        console.log('\nClosing database connection pool...');
        await DB.default.end(); 
        console.log('Connection pool closed. Process will now exit.');
    }
}

// Execute the test function
//runAddFriendTest();
//runSearchTest()
//runRemoveFriendTest();
// runGetFriendsTest();
// testGetAllSchedules();
// runAddCommentTest();
// runSetFlagCommentTest()
// runGetAllFlaggedCommentTest_ReadOnly()
// runResetFlagCommentTest()
// runRemoveCommentTest();
// runDeleteAccountTest();
// runUpdatePasswordTest();
// runVerifyCurrentPasswordTest();
// runCheckIfAdminTest();
// runGetFullNameByEmailTest();
testUpdateAccountDetails();
