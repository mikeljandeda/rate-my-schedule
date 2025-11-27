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
  const userEmail = user?.user_email;

  // MAKE SURE TO DO THE REDIRECT BEFORE FETCHING FROM THE DATABASE TO REDUCE UNNECESSARY FETCHING

  // if (the email i find in the cookie is the admins email) {
  //   then we return victors component
  // } else {
  //   we return the normal dashboard client
  // }

  // Getting friends (this will be passed to the component)
  const friends = await GetFriends_Client(username);

  // Get allUserPosts() / getAllUserSchedules
  // 

  // Pretend that these are the schedules that the user has from the database

  const schedules = [
    // ============================ 1 ============================
    {
      username: "janeDoe",
      timestamp: "2023-10-26 14:30:00",
      description: "This is the description",
      scheduleName: "Schedule Name",
      programMajor: "Computer Science",

      schedule: {
        courses: [
          {
            courseCode: "CPSC 233 LEC",
            day: "MWF",
            start: "09:00",
            end: "10:00",
            color: "#F54927",
            tutorial: {
              courseCode: "CPSC 233 TUT",
              day: "TR",
              start: "10:00",
              end: "11:00"
            }
          },
          {
            courseCode: "CPSC 329 LEC",
            day: "TR",
            start: "11:00",
            end: "12:00",
            color: "#408e7dff",
            tutorial: {
              courseCode: "CPSC 329 TUT",
              day: "TR",
              start: "15:00",
              end: "16:00"
            }
          },
          {
            courseCode: "CPSC 355 LEC",
            day: "MWF",
            start: "12:00",
            end: "13:00",
            color: "#2738f5ff",
            tutorial: null
          },
          {
            courseCode: "CPSC 331 LEC",
            day: "TR",
            start: "14:00",
            end: "15:00",
            color: "#f5dd27ff",
            tutorial: null
          },
          {
            courseCode: "CPSC 457 LEC",
            day: "MWF",
            start: "15:00",
            end: "16:00",
            color: "#2ef527ff",
            tutorial: null
          }
        ]
      },

      reviews: [
        {
          username: "bob",
          difficultyRating: 3,
          workloadRating: 2,
          comment: "This is my comment",
          timestamp: "2023-10-26 14:30:00",
          reportFlag: false
        }
      ],

      overallRating: 3.2
    },

    // ============================ 2 ============================
    {
      username: "johnSmith",
      timestamp: "2023-11-05 09:12:00",
      description: "Light schedule with focus on theory courses.",
      scheduleName: "Fall 2023 Plan",
      programMajor: "Computer Science",

      schedule: {
        courses: [
          {
            courseCode: "CPSC 319 LEC",
            day: "MWF",
            start: "10:00",
            end: "11:00",
            color: "#4A90E2",
            tutorial: null
          },
          {
            courseCode: "CPSC 331 LEC",
            day: "TR",
            start: "12:30",
            end: "13:45",
            color: "#50E3C2",
            tutorial: {
              courseCode: "CPSC 331 TUT",
              day: "TR",
              start: "14:00",
              end: "15:00"
            }
          },
          {
            courseCode: "CPSC 355 LEC",
            day: "MWF",
            start: "14:00",
            end: "15:00",
            color: "#9013FE",
            tutorial: null
          }
        ]
      },

      reviews: [
        {
          username: "alice",
          difficultyRating: 4,
          workloadRating: 3,
          comment: "Challenging but manageable.",
          timestamp: "2023-11-10 16:20:00",
          reportFlag: false
        },
        {
          username: "mike",
          difficultyRating: 3,
          workloadRating: 2,
          comment: "Good pacing overall.",
          timestamp: "2023-11-11 12:05:00",
          reportFlag: false
        }
      ],

      overallRating: 4.0
    },

    // ============================ 3 ============================
    {
      username: "sarahLee",
      timestamp: "2023-09-20 16:45:00",
      description: "Heavy programming semester!",
      scheduleName: "Winter 2024 Courses",
      programMajor: "Software Engineering",

      schedule: {
        courses: [
          {
            courseCode: "ENSF 409 LEC",
            day: "MWF",
            start: "09:00",
            end: "10:00",
            color: "#F5A623",
            tutorial: null
          },
          {
            courseCode: "CPSC 471 LEC",
            day: "TR",
            start: "10:00",
            end: "11:30",
            color: "#D0021B",
            tutorial: {
              courseCode: "CPSC 471 LAB",
              day: "MWF",
              start: "14:00",
              end: "16:00"
            }
          },
          {
            courseCode: "CPSC 441 LEC",
            day: "MWF",
            start: "13:00",
            end: "14:00",
            color: "#417505",
            tutorial: null
          }
        ]
      },

      reviews: [
        {
          username: "mike",
          difficultyRating: 5,
          workloadRating: 4,
          comment: "Very tough networking course load.",
          timestamp: "2023-09-25 12:10:00",
          reportFlag: false
        },
        {
          username: "laura",
          difficultyRating: 4,
          workloadRating: 3,
          comment: "Labs are intense but helpful.",
          timestamp: "2023-09-26 10:15:00",
          reportFlag: false
        }
      ],

      overallRating: 3.8
    },

    // ============================ 4 ============================
    {
      username: "danielK",
      timestamp: "2023-10-10 11:00:00",
      description: "Balanced schedule with one hard course.",
      scheduleName: "My Term Schedule",
      programMajor: "Computer Science",

      schedule: {
        courses: [
          {
            courseCode: "CPSC 449 LEC",
            day: "TR",
            start: "09:30",
            end: "10:45",
            color: "#7F8C8D",
            tutorial: null
          },
          {
            courseCode: "CPSC 471 LEC",
            day: "MWF",
            start: "12:00",
            end: "13:00",
            color: "#F39C12",
            tutorial: {
              courseCode: "CPSC 471 LAB",
              day: "TR",
              start: "16:00",
              end: "18:00"
            }
          },
          {
            courseCode: "STAT 327 LEC",
            day: "MWF",
            start: "15:00",
            end: "16:00",
            color: "#16A085",
            tutorial: null
          }
        ]
      },

      reviews: [
        {
          username: "laura",
          difficultyRating: 2,
          workloadRating: 3,
          comment: "Pretty easy load except 471.",
          timestamp: "2023-10-11 09:30:00",
          reportFlag: false
        },
        {
          username: "peter",
          difficultyRating: 3,
          workloadRating: 2,
          comment: "Good mix of courses.",
          timestamp: "2023-10-12 14:20:00",
          reportFlag: false
        }
      ],

      overallRating: 3.5
    },

    // ============================ 5 ============================
    {
      username: "emilyC",
      timestamp: "2023-08-15 08:15:00",
      description: "All morning classes, weekends free!",
      scheduleName: "Morning Grind",
      programMajor: "Computer Science",

      schedule: {
        courses: [
          {
            courseCode: "CPSC 231 LEC",
            day: "MWF",
            start: "08:00",
            end: "09:00",
            color: "#8B572A",
            tutorial: {
              courseCode: "CPSC 231 LAB",
              day: "MWF",
              start: "10:00",
              end: "12:00"
            }
          },
          {
            courseCode: "MATH 211 LEC",
            day: "MWF",
            start: "09:00",
            end: "10:00",
            color: "#BD10E0",
            tutorial: null
          },
          {
            courseCode: "CPSC 219 LEC",
            day: "TR",
            start: "11:00",
            end: "12:15",
            color: "#F8E71C",
            tutorial: null
          }
        ]
      },

      reviews: [
        {
          username: "tom",
          difficultyRating: 3,
          workloadRating: 2,
          comment: "Perfect for early birds.",
          timestamp: "2023-08-16 17:45:00",
          reportFlag: false
        },
        {
          username: "jess",
          difficultyRating: 2,
          workloadRating: 2,
          comment: "Nice morning schedule.",
          timestamp: "2023-08-17 09:30:00",
          reportFlag: false
        }
      ],

      overallRating: 4.3
    }
  ];





  return <DashboardClient 
      username={username || "Guest"}
      friends={friends} 
      schedules={schedules}
      userEmail={userEmail} />;
}














