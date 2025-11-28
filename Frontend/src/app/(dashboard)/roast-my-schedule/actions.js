"use server";
import {setFlagComment_Client, addComment_Client} from "@/lib/db"; //function to get all the schedule


//Setter send changes to database

//Need to do setFlag for comments
export async function setFlag(commentID) {
    try{
        return setFlagComment_Client(commentID);
    }catch(err){
        console.log("Fail to flag a comment: ", err)
    }
}

//Need to fix addComment Remove username and overall fields!
export async function addComment(username, workload, difficulty, overall, scheduleID, commentText ){
    try{
        return addComment_Client(username, workload, difficulty, overall, scheduleID, commentText);
    }catch(err){
        console.log("Fail to add comment: ", err)
    }
}