import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt";
import DashboardClient from "./DashboardClient";
// Imports for all of the database functions
import {GetFriends_Client} from "@/lib/db";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get?.("jwt")?.value;
  const user = jwt ? extractUserFromToken(jwt) : null;

  const username = user?.username;

  // I am also going to fetch data from the database from here that i need for the page
  // The values I get should also be passed as json to the client component

  // Getting friends (this will be passed to the component)
  const friends = await GetFriends_Client(username);

  // figure out how i would be able to use the add friend function within the component

  

  return <DashboardClient 
      username={username || "Guest"}
      friends={friends} />;
}














