import db from "../../../../lib/db.js";

const DAY_MAP = {
  M: "Monday",
  T: "Tuesday",
  W: "Wednesday",
  R: "Thursday",
  F: "Friday",
};

// ---------- Expand "MWF 10:00-10:50" into 3 separate lecture objects ----------
function expandLectures(course) {
  if (!course.time) return [];

  const parts = course.time.trim().split(/\s+/);
  if (parts.length < 2) return [];

  const dayStr = parts[0];       // e.g., "MWF"
  const [start, end] = parts[1].split("-");

  return dayStr.split("").map((d) => ({
    day: DAY_MAP[d],
    start,
    end,
  }));
}

// ---------- Expand tutorial row like "Friday 18:00-20:00" ----------
function expandTutorial(tutorial) {
  if (!tutorial.time) return [];

  const parts = tutorial.time.trim().split(/\s+/);
  if (parts.length < 2) return [];

  const dayStr = parts[0];            // e.g. "MW", "TR", "F"
  const [start, end] = parts[1].split("-");

  return dayStr.split("").map((d) => ({
    tutorial_id: tutorial.tutorial_id,
    section: tutorial.section,
    day: DAY_MAP[d],                  // <-- FIXED
    start,
    end,
  }));
}

// ---------- GET handler ----------
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const year = searchParams.get("year");
    const semester = searchParams.get("semester");

    if (!year || !semester) {
      return Response.json({ error: "Missing year or semester" }, { status: 400 });
    }

    const yearSemester = `${year} ${semester}`;

    // Fetch courses
    const [courses] = await db.query(
      "SELECT * FROM Courses WHERE year_semester = ?",
      [yearSemester]
    );

    if (courses.length === 0) {
      return Response.json([], { status: 200 });
    }

    // Fetch tutorials for these courses
    const courseIds = courses.map((c) => c.course_id);

    const [tutorials] = await db.query(
      `SELECT * FROM Tutorials WHERE course_id IN (${courseIds.map(() => "?").join(",")})`,
      courseIds
    );

    // Group tutorials by course_id
    const tutorialsByCourse = {};
    tutorials.forEach((t) => {
      if (!tutorialsByCourse[t.course_id]) tutorialsByCourse[t.course_id] = [];
      tutorialsByCourse[t.course_id].push(t);
    });

    // ---------- Build final nested structure ----------
    const result = courses.map((course) => {
      const lectures = expandLectures(course);

      const rawTuts = tutorialsByCourse[course.course_id] || [];
      const tutorials = rawTuts
        .flatMap((t) => expandTutorial(t));

      return {
        course_id: course.course_id,
        course_code: course.course_code,
        course_title: course.course_title,
        section: course.section,

        lectures,   // array of {day,start,end}
        tutorials   // array of {tutorial_id, section, day, start, end}
      };
    });

    return Response.json(result, { status: 200 });

  } catch (err) {
    console.error("API Error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
