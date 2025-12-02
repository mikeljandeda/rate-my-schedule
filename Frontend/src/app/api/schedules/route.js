import db from "../../../../lib/db.js";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      schedule_name,
      program,
      user_email,
      courses // array of { course_id, tutorial_id, colour }
    } = body;

    if (!schedule_name || !user_email || !Array.isArray(courses)) {
      return Response.json({ error: "Missing fields" }, { status: 400 });
    }

    // 1. Insert into Schedule
    const [scheduleResult] = await db.query(
      `INSERT INTO Schedule (schedule_name, program, user_email)
       VALUES (?, ?, ?)`,
      [schedule_name, program, user_email]
    );

    const schedule_id = scheduleResult.insertId;

    // 2. Insert each course into Schedule_and_Courses
    const values = courses.map(c => [
      c.course_id,
      schedule_id,
      c.tutorial_id || null,
      c.colour || null
    ]);

    await db.query(
      `INSERT INTO Schedule_and_Courses (course_id, schedule_id, tutorial_id, colour)
       VALUES ?`,
      [values]
    );

    return Response.json({ success: true, schedule_id }, { status: 200 });

  } catch (err) {
    console.error("Save Schedule Error:", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}