"use server";
import {setFlagComment_Client, addComment_Client} from "@/lib/db"; //function to get all the schedule


//Setter send changes to database

export async function setFlag(commentID) {
    try{
        return setFlagComment_Client(commentID);
    }catch(EXCEPTION){
        console.log("Fail to flag a comment!")
    }
}

export async function addComment(username, workload, difficulty, overall, scheduleID, commentText ){
    try{
        return addComment_Client(username, workload, difficulty, overall, scheduleID, commentText);
    }catch(EXCEPTION){
        console.log("Fail to add comment!")
    }
}