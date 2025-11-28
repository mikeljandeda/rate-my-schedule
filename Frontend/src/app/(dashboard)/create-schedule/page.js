"use client";

import React, { useState } from "react";
import "./create-schedule.css";

/* ---------- Helpers for the grid ---------- */

const DAY_TO_COLUMN = {
  Monday: 2,
  Tuesday: 3,
  Wednesday: 4,
  Thursday: 5,
  Friday: 6,
};

function timeToRow(timeStr) {
  const [hour, minute] = timeStr.split(":").map(Number);
  const decimal = hour + minute / 60;
  const base = 8; // starting at 8am
  return (decimal - base) * 2 + 2; 
}

const COLOR_POOL = ["blue", "green", "yellow", "purple", "red", "orange"];

function assignColor(existingCourses) {
  const usedColors = existingCourses.map(c => c.color);
  const available = COLOR_POOL.filter(c => !usedColors.includes(c));

  // If all 6 colors used, recycle (or you can pick random)
  if (available.length === 0) return COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];

  return available[0]; // use first free color
}

/* ---------- Weekly schedule grid component ---------- */

function WeeklySchedule({ courses }) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const hours = Array.from({ length: 14 }, (_, i) => 8 + i); // 8am–9pm

  return (
    <div className="cs-schedule-wrapper">
      <div className="cs-schedule-grid">
        {/* Top-left empty header cell */}
        <div className="cs-header-empty" />

        {/* Day headers */}
        {days.map((day, index) => (
          <div
            key={day}
            className="cs-day-header"
            style={{ gridColumn: index + 2, gridRow: 1 }}
          >
            {day}
          </div>
        ))}

        {/* Time labels + background cells */}
        {hours.map((hour, rowIndex) => {
          const row = rowIndex + 2;
          const labelHour = hour <= 12 ? hour : hour - 12;
          const ampm = hour < 12 ? "AM" : "PM";

          return (
            <React.Fragment key={hour}>
              {/* Time label in first column */}
              <div
                className="cs-time-cell"
                style={{ gridColumn: 1, gridRow: row }}
              >
                {labelHour}:00 {ampm}
              </div>

              {/* Empty slots for each day at this time */}
              {days.map((day, colIndex) => (
                <div
                  key={`${day}-${hour}`}
                  className="cs-slot-cell"
                  style={{ gridColumn: colIndex + 2, gridRow: row }}
                />
              ))}
            </React.Fragment>
          );
        })}

        {/* Course blocks */}
        {courses.map((cls) => (
          <div
            key={`${cls.course_id}-${cls.section}-${cls.type}`}
            className={`cs-class-block cs-${cls.color}`}
            style={{
              gridColumn: DAY_TO_COLUMN[cls.day],
              gridRow: `${timeToRow(cls.start)} / ${timeToRow(cls.end)}`,
            }}
          >
            <div className="cs-class-title">{cls.course_code} ({cls.section})</div>
            <div className="cs-class-time">
              {cls.start} – {cls.end}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Main Create Schedule Page ---------- */
export default function CreateSchedulePage() {

  const [scheduleName, setScheduleName] = useState("");
  const [program, setProgram] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");

  // Loading from DB
  const [courseCatalog, setCourseCatalog] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const canChooseCourses = scheduleName.trim() !== "" && year.trim() !== "" && semester.trim() !== "";

  // Load courses from backend when year + semester are chosen
  async function fetchCourses() {
    try {
      const response = await fetch(`/api/schedules?year=${year}&semester=${semester}`);
      const data = await response.json();

      setCourseCatalog(data);

    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  }


  // Trigger course loading when year + semester are filled
  React.useEffect(() => {
    if (canChooseCourses) {
      fetchCourses();
    }
  }, [year, semester]);

  
  function addCourse(course) {
    if (selectedCourses.some((c) =>
        c.course_id === course.course_id &&
        c.tutorial_id === course.tutorial_id
    )) {
      return;
    }

    const color = assignColor(selectedCourses);

    setSelectedCourses([...selectedCourses, { ...course, color }]);
  }

  function removeCourse(course) {
    // remove EVERY entry (lecture and tutorials) with same course_id
    setSelectedCourses(selectedCourses.filter(
      (c) => c.course_id !== course.course_id
    ));

  }

  return (
    <div className="cs-page">
      {/* Blue hero banner */}
      <section className="cs-hero">
        <h1>Create Your Course Schedule</h1>
        <p>
          Build your perfect semester schedule with University of Calgary
          courses and get feedback from fellow students.
        </p>
      </section>

      {/* Main two-column content */}
      <section className="cs-main">
        {/* LEFT COLUMN */}
        <div className="cs-left">
          {/* Schedule Details */}
          <div className="cs-card">
            <h2 className="cs-card-title">Schedule Details</h2>

            <label className="cs-field">
              <span>Schedule Name <span className="cs-required">*</span></span>
              <input
                type="text"
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                placeholder="Fall 2025"
              />
            </label>

            <label className="cs-field">
              <span>Program/Major</span>
              <input
                type="text"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                placeholder="e.g., Computer Science, Engineering"
              />
            </label>

            <label className="cs-field">
              <span>Year <span className="cs-required">*</span></span>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                <option value="">Select year</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </label>

            <label className="cs-field">
              <span>Semester <span className="cs-required">*</span></span>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">Select semester</option>
                <option value="Fall">Fall</option>
                <option value="Winter">Winter</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
              </select>
            </label>
          </div>

          {/* Add Courses */}
          <div className="cs-card">
            <h2 className="cs-card-title">Add Courses</h2>

            <label className="cs-field">
              <span>Search Courses</span>
              <input
                type="text"
                placeholder={
                  canChooseCourses
                    ? "Search courses…"
                    : "Complete * fields first"
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={!canChooseCourses}
              />
            </label>

            {/* Search Results */}
            {canChooseCourses && searchTerm.trim().length > 0 && (
              <div className="cs-course-chip-list">

                {Object.values(
                  courseCatalog.reduce((acc, blk) => {
                    if (!acc[blk.course_id]) {
                      acc[blk.course_id] = {
                        course_id: blk.course_id,
                        course_code: blk.course_code,
                        name: blk.name,
                      };
                    }
                    return acc;
                  }, {})
                )
                  .filter((c) => {
                    const s = searchTerm.toUpperCase().replace(/\s+/g, "");
                    const code = c.course_code.toUpperCase().replace(/\s+/g, "");
                    return code.startsWith(s);
                  })
                  .map((course) => (
                    <button
                      key={course.course_id}
                      type="button"
                      className="cs-course-chip"
                      onClick={() => {
                        const blocks = courseCatalog.filter(
                          (blk) => blk.course_id === course.course_id
                        );
                        blocks.forEach((blk) => addCourse(blk));
                      }}
                    >
                      <span className="cs-course-code">{course.course_code}</span>
                    </button>
                ))}

              </div>
            )}



            {/* Selected Courses (MOVING INSIDE THIS CARD) */}
            <h3 className="cs-subheading" style={{ marginTop: "16px" }}>Selected Courses</h3>

            <ul className="cs-selected-list">
              {selectedCourses.length === 0 && (
                <li className="cs-no-courses">No courses added yet</li>
              )}

              {Object.values(
                selectedCourses.reduce((acc, course) => {
                  acc[course.course_id] = course;
                  return acc;
                }, {})
              ).map((course) => (
                <li key={course.course_id} className="cs-selected-item">
                  <div className="cs-course-code">{course.course_code} — {course.name}</div>

                  <button
                    type="button"
                    className="cs-remove-btn"
                    onClick={() => removeCourse(course)}
                  >
                    Remove
                  </button>
                </li>
              ))}

            </ul>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="cs-right">
          <div className="cs-card cs-schedule-card">
            <div className="cs-schedule-header-row">
              <h2 className="cs-card-title">Weekly Schedule</h2>
              <div className="cs-schedule-header-actions">
                <button type="button" className="cs-btn-danger">
                  Clear All
                </button>
              </div>
            </div>

            <p className="cs-instructions">
              <strong>Instructions:</strong> Select a course from the left panel
              by searching for course number. If a course happens at the same
              time as another it will show an error unless there is another
              lecture time that is available.
            </p>

            <WeeklySchedule courses={selectedCourses} />

            <div className="cs-schedule-footer">
              <button type="button" className="cs-btn-primary">
                Share Schedule for Feedback
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
