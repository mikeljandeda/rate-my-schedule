import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { extractUserFromToken } from "@/lib/jwt";
import DashboardClient from "./DashboardClient";
// Imports for all of the database functions
import {GetFriends_Client, getAllSchedules, checkIfAdmin_Admin, getFullNameByEmail} from "@/lib/db";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get?.("jwt")?.value;
  const user = jwt ? extractUserFromToken(jwt) : null;

  const username = user?.username;
  const userEmail = user?.user_email;

  const isAdmin = await checkIfAdmin_Admin(userEmail);

  if (isAdmin) {
    redirect("/dashboard/admin");
  }

  // Get the users full name for the greeting
  const fullName = await getFullNameByEmail(userEmail);

  // Getting friends (this will be passed to the component)
  const friends = await GetFriends_Client(username);

  // Get allUserPosts() / getAllUserSchedules
  const schedules = await getAllSchedules(userEmail);


  // Pretend that these are the schedules that the user has from the database

  return <DashboardClient 
      username={username || "Guest"}
      friends={friends} 
      schedules={schedules}
      userEmail={userEmail} 
      fullName={fullName}/>;
}














