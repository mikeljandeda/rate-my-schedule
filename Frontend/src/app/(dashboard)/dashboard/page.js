import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { extractUserFromToken } from "@/lib/jwt";
import DashboardClient from "./DashboardClient";
// Imports for all of the database functions
import {GetFriends_Client, getAllSchedules} from "@/lib/db";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const jwt = cookieStore.get?.("jwt")?.value;
  const user = jwt ? extractUserFromToken(jwt) : null;

  const username = user?.username;
  const userEmail = user?.user_email;


  if (userEmail === "admin1@ucalgary.ca") {
    redirect("/dashboard/admin"); // <-- inside the route group
  }

  // Getting friends (this will be passed to the component)
  const friends = await GetFriends_Client(username);

  // Get allUserPosts() / getAllUserSchedules
  const schedulesReal = await getAllSchedules(userEmail);

  const schedules = [
  {
    "user_name": "jdoe",
    "created_at": "2025-11-28T01:16:09.000Z",
    "schedule_name": "jane schedule",
    "program": "Computer Science",
    "schedule_id": 1,
    "courses": [
      {
        "CourseCode": "CPSC 231 LEC",
        "colour": "45F74C",
        "day": "MWF",
        "start": "10:00",
        "end": "10:50",
        "tutorial": {
          "CourseCode": "CPSC 231 TUT",
          "day": "TR",
          "start": "18:00",
          "end": "20:00"
        }
      },
      {
        "CourseCode": "SENG 300 LEC",
        "colour": "FF5733",
        "day": "TR",
        "start": "14:00",
        "end": "15:15",
        "tutorial": {
          "CourseCode": "SENG 300 TUT",
          "day": "TR",
          "start": "17:00",
          "end": "17:50"
        }
      },
      {
        "CourseCode": "CPSC 457 LEC",
        "colour": "FDD835",
        "day": "MWF",
        "start": "9:00",
        "end": "9:50",
        "tutorial": null
      },
      {
        "CourseCode": "CPSC 329 LEC",
        "colour": "335BFF",
        "day": "MWF",
        "start": "12:00",
        "end": "12:50",
        "tutorial": null
      }
    ],
    "Reviews": [
      {
        "username": "jdoe",
        "Difficulty_Rating": 2,
        "Workload_Rating": 3,
        "Comment": "Pretty manageable workload.",
        "TimeStamp": "2025-11-28T01:16:09.000Z",
        "Report_Flag": 0
      }
    ],
    "Overall_Ratings": "2.5",
    "Avg_Difficulty_Rating": "2.0",
    "Avg_Workload_Rating": "3.0"
  }
];

  // console.log(schedulesReal);
  console.log(JSON.stringify(schedulesReal, null, 2));


  // Pretend that these are the schedules that the user has from the database

  return <DashboardClient 
      username={username || "Guest"}
      friends={friends} 
      schedules={schedules}
      userEmail={userEmail} />;
}














