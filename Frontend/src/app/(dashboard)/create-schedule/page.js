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
  const [hour] = timeStr.split(":").map(Number);
  const base = 8; // 8:00 AM is first row
  return (hour - base) + 2; // +2 because row 1 is day header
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
        {courses.map((cls, idx) => (
          <div
            key={idx}
            className={`cs-class-block cs-${cls.color}`}
            style={{
              gridColumn: DAY_TO_COLUMN[cls.day],
              gridRow: `${timeToRow(cls.start)} / ${timeToRow(cls.end)}`,
            }}
          >
            <div className="cs-class-title">{cls.course}</div>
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
      const response = await fetch(`/api/courses?year=${year}&semester=${semester}`);
      const data = await response.json();

      // Convert DB fields to frontend fields
      const formatted = data.map((c) => ({
        code: c.course_code,
        name: c.course_title,
        section: c.section,
        time: c.time,
        year_semester: c.year_semester,
      }));

      setCourseCatalog(formatted);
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
    if (selectedCourses.some((c) => c.code === course.code)) {
      return;
    }

    // Assign a unique color
    const color = assignColor(selectedCourses);

    const courseWithColor = {
      ...course,
      color
    };

    setSelectedCourses([...selectedCourses, courseWithColor]);
  }

  function removeCourse(code) {
    setSelectedCourses(selectedCourses.filter((c) => c.code !== code));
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
                {courseCatalog
                  .filter((c) => {
                    const s = searchTerm.toLowerCase();

                    return (
                      c.code.toLowerCase().includes(s) || 
                      c.name.toLowerCase().includes(s) ||
                      c.code.toLowerCase().replace(" ", "").includes(s.replace(" ", ""))
                    );
                  })
                  .map((course) => (
                    <button
                      key={course.code}
                      type="button"
                      className="cs-course-chip"
                      onClick={() => addCourse(course)}
                    >
                      <span className="cs-course-code">{course.code}</span>
                      <span className="cs-course-name">{course.name}</span>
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

              {selectedCourses.map((course) => (
                <li key={course.code} className="cs-selected-item">
                  <div>
                    <div className="cs-course-code">{course.code}</div>
                    <div className="cs-course-name">{course.name}</div>
                  </div>
                  <button
                    type="button"
                    className="cs-remove-btn"
                    onClick={() => removeCourse(course.code)}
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
