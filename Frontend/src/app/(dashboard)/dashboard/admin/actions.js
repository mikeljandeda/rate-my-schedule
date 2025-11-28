"use server";
import { removeComment_Admin, resetFlagComment_Admin} from "@/lib/db";

export async function removeComment(commentID){
    try{
        return await removeComment_Admin(commentID);
    }catch(err){
        console.log("Error removing comment: ", err);
        throw err;
    }
}

export async function resetFlag(commentId) {
    try{
        return await resetFlagComment_Admin(commentId);
    }catch(err){
        console.log("Error resetting flag: ", err);
        throw err;
    }
}