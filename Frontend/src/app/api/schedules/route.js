import db from "../../../../lib/db.js";

const DAY_MAP = {
  M: "Monday",
  T: "Tuesday",
  W: "Wednesday",
  R: "Thursday",
  F: "Friday",
};

// --- Expand lecture times like: "MWF 10:00-10:50" ---
function expandLecture(course) {
  if (!course.time) return [];

  // Split safely no matter how many spaces
  const parts = course.time.trim().split(/\s+/);
  if (parts.length < 2) return [];

  const daysStr = parts[0];
  const [start, end] = parts[1].split("-");

  return daysStr.split("").map((d) => ({
    type: "lecture",
    course_id: course.course_id,
    tutorial_id: null,
    course_code: course.course_code,
    name: course.course_title,
    section: course.section,
    day: DAY_MAP[d] || null,
    start,
    end,
  }));
}


// --- Expand tutorial times like: "Friday 18:00-20:00" ---
function expandTutorial(tutorial, course) {
  if (!tutorial.time) return null;

  const parts = tutorial.time.trim().split(/\s+/);
  if (parts.length < 2) return null;

  const day = parts[0];
  const [start, end] = parts[1].split("-");

  return {
    type: "tutorial",
    course_id: course.course_id,
    tutorial_id: tutorial.tutorial_id,
    course_code: course.course_code,
    name: course.course_title,
    section: tutorial.section,
    day,
    start,
    end,
  };
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const year = searchParams.get("year");
    const semester = searchParams.get("semester");

    if (!year || !semester) {
      return Response.json(
        { error: "Missing year or semester" },
        { status: 400 }
      );
    }

    const yearSemester = `${year} ${semester}`;

    // Fetch all courses for this year + semester
    const [courses] = await db.query(
      `SELECT * FROM Courses WHERE year_semester = ?`,
      [yearSemester]
    );

    if (courses.length === 0) {
      return Response.json([], { status: 200 });
    }

    // Fetch ALL tutorials in a single query
    const courseIds = courses.map((c) => c.course_id);

    const [tutorials] = await db.query(
      `SELECT * FROM Tutorials WHERE course_id IN (${courseIds.map(() => "?").join(",")})`,
      courseIds
    );

    // Group tutorials by course_id
    const tutorialMap = {};
    for (const t of tutorials) {
      if (!tutorialMap[t.course_id]) tutorialMap[t.course_id] = [];
      tutorialMap[t.course_id].push(t);
    }

    // Final result
    const expanded = [];

    for (const course of courses) {
      // Expand lectures
      expanded.push(...expandLecture(course));

      // Expand tutorials for this course (if any)
      const tList = tutorialMap[course.course_id] || [];
      for (const t of tList) {
        const expandedTutorial = expandTutorial(t, course);
        if (expandedTutorial) expanded.push(expandedTutorial);
      }
    }

    return Response.json(expanded, { status: 200 });

  } catch (error) {
    console.error("Error in /api/courses:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
