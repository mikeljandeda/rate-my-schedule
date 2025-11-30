
import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt";
import RoastMySchedulePageClient from "./roastMyScheduleClient";
import {getAllSchedules} from "@/lib/db";

export default async function RoastMySchedulePage() {

  const cookieStore = await cookies();
  const jwt = cookieStore.get?.("jwt")?.value;
  const user = jwt ? extractUserFromToken(jwt) : null;
  const username = user?.username;



  const allSchedules = await getAllSchedules(); //return a list of all schedule
  console.log(allSchedules);
  

  return(
    <RoastMySchedulePageClient posts={allSchedules} username={username || "Guest"}/>
  );
}
