"use server";
import {setFlagComment_Client, addComment_Client} from "@/lib/db"; //function to get all the schedule


//Setter send changes to database

//Need to do setFlag for comments
export async function setFlag(commentID) {
    try{
        return setFlagComment_Client(commentID);
    }catch(err){
        console.log("Fail to flag a comment: ", err);
        throw err;
    }
}

//Need to fix addComment Remove username and overall fields!
//Now grab username from cooki and remove overall
export async function addComment(username, workload, difficulty, scheduleID, commentText ){
    try{
        const created = addComment_Client(username, workload, difficulty, scheduleID, commentText);
        return created;
    }catch(err){
        console.log("Fail to add comment: ", err);
        throw err;
    }
}