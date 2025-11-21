import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get?.("jwt")?.value;
  const user = jwt ? extractUserFromToken(jwt) : null;

  // I am also going to fetch data from the database from here that i need for the page
  // The values I get should also be passed as json to the client component
  

  return <DashboardClient username={user?.username || "Guest"} />;
}














