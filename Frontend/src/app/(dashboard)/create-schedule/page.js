"use client";

import React, { useState, useEffect } from "react";
import "./create-schedule.css";

/* ---------- Weekly schedule display (new grid) ---------- */

const COLOR_POOL = ["#6eafff", "#97f7b8", "#faf18f", "#9c86ff", "#ff6767", "#ffb35c"];

function assignColor(existing) {
  const used = existing.map((c) => c.color);
  const available = COLOR_POOL.filter((c) => !used.includes(c));
  return available.length > 0
    ? available[0]
    : COLOR_POOL[Math.floor(Math.random() * COLOR_POOL.length)];
}

function WeeklySchedule({ courses }) {
  const DAY_TO_COLUMN = {
    Monday: 2,
    Tuesday: 3,
    Wednesday: 4,
    Thursday: 5,
    Friday: 6,
  };

  const BASE_HOUR_MINUTES = 8 * 60; // 8:00 AM start
  const BASE_GRID_LINE = 2;         // First minute-row begins at grid row 2

  // "10:30" → minute grid line
  function timeToGridLine(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return BASE_GRID_LINE + ((h * 60 + m) - BASE_HOUR_MINUTES);
  }

  // duration in minutes ("10:00" → "10:50" = 50)
  function durationMinutes(start, end) {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    return (eh * 60 + em) - (sh * 60 + sm);
  }

  // "10:00" → "10:00 AM"
  function format12(t) {
    let [h, m] = t.split(":");
    h = Number(h);
    const ampm = h >= 12 ? "PM" : "AM";
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return `${h}:${m} ${ampm}`;
  }

  function normalizeColor(value) {
    if (!value) return "#ccc";         // fallback gray
    return value.startsWith("#") ? value : `#${value}`;
  }

  return (
    <div className="cs-schedule-wrapper">
      <div className="cs-schedule-grid">

        {/* Day headers */}
        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day, i) => (
          <div
            key={day}
            className="cs-day-header"
            style={{ gridColumn: i + 2, gridRow: 1 }}
          >
            {day}
          </div>
        ))}

        {/* Hour grid lines */}
        {Array.from({ length: 14 }, (_, i) => 8 + i).map(hour => {
          const rowStart = timeToGridLine(`${hour}:00`);
          const dh = hour > 12 ? hour - 12 : hour;
          const ampm = hour < 12 ? "AM" : "PM";

          return (
            <React.Fragment key={hour}>
              {/* Left time label */}
              <div
                className="cs-time-cell"
                style={{ gridColumn: 1, gridRow: `${rowStart} / span 60` }}
              >
                {dh}:00 {ampm}
              </div>

              {/* Background cells */}
              {[2,3,4,5,6].map(column => (
                <div
                  key={`${hour}-${column}`}
                  className="cs-slot-cell"
                  style={{ gridColumn: column, gridRow: `${rowStart} / span 60` }}
                />
              ))}
            </React.Fragment>
          );
        })}

        {/* CLASS BLOCKS */}
        {courses.map((cls, i) => {
          const startRow = timeToGridLine(cls.start);
          const span = durationMinutes(cls.start, cls.end);

          return (
            <div
              key={i}
              className="cs-class-block"
              style={{
                gridColumn: DAY_TO_COLUMN[cls.day],
                gridRow: `${startRow} / span ${span}`,
                backgroundColor: normalizeColor(cls.color),
              }}
            >
              <div className="cs-class-title">{cls.course_code} {cls.type === "tutorial" ? "Tut" : "Lec"}</div>
              <div className="cs-class-time">
                {format12(cls.start)} – {format12(cls.end)}
              </div>
            </div>
          );
        })}

      </div>
    </div>
  );
}


/* ---------- Main Page ---------- */

export default function CreateSchedulePage() {
  const [scheduleName, setScheduleName] = useState("");
  const [program, setProgram] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  
 

  // Only storing selected courses (empty initially)
  const [selectedCourses, setSelectedCourses] = useState([]);
  const uniqueSelectedCourses = Object.values(
    selectedCourses.reduce((acc, block) => {
      if (!acc[block.course_id]) {
        acc[block.course_id] = {
          course_id: block.course_id,
          course_code: block.course_code,
          course_title: block.course_title
        };
      }
      return acc;
    }, {})
  );
  const selectedIds = new Set(uniqueSelectedCourses.map(c => c.course_id));

  const filteredResults = searchResults.filter((course) => {
    const term = searchTerm.toLowerCase();
    if (!term) return false; // nothing typed → no results

    return (
      course.course_code.toLowerCase().includes(term)
    );
  });

  function timeToMinutes(t) {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  }

  function hasConflict(newBlocks) {
    for (const nb of newBlocks) {
      const newStart = timeToMinutes(nb.start);
      const newEnd   = timeToMinutes(nb.end);

      for (const ex of selectedCourses) {
        if (ex.day !== nb.day) continue; // Only conflict if same day

        const exStart = timeToMinutes(ex.start);
        const exEnd   = timeToMinutes(ex.end);

        // Overlap rule
        if (newStart < exEnd && newEnd > exStart) {
          return true;
        }
      }
    }
    return false;
  }

  function addCourse(course) {
    // Assign consistent color
    const color = assignColor(selectedCourses);

    // A course may contain multiple blocks (lectures, tutorials)
    const blocks = [];
    
    // --- LIMIT to 6 unique courses ---
    if (uniqueSelectedCourses.length >= 6) {
      alert("You can only select up to 6 courses.");
      return;
    }

    course.lectures.forEach((lec) => {
      blocks.push({
        ...lec,
        type: "lecture",
        section: course.section,
        color,
        course_id: course.course_id,
        course_code: course.course_code,
        course_title: course.course_title
      });
    });

    course.tutorials.forEach((tut) => {
      blocks.push({
        ...tut,
        type: "tutorial",
        section: tut.section || course.section,
        color,
        course_id: course.course_id,
        course_code: course.course_code,
        course_title: course.course_title
      });
    });

     // --- TIME CONFLICT CHECK ---
    if (hasConflict(blocks)) {
      alert("Time conflict! This course overlaps with one or more courses in your schedule.");
      return;
    }

    // If no conflict add course
    setSelectedCourses([...selectedCourses, ...blocks]);
  }


  function removeCourse(course) {
    setSelectedCourses(selectedCourses.filter((c) => c.course_id !== course.course_id));
  }

  async function fetchCourses() {
    if (!year || !semester) return;

    try {
      const res = await fetch(`/api/courses?year=${year}&semester=${semester}`);

      if (!res.ok) {
        console.error("Failed to fetch courses");
        return;
      }

      const data = await res.json();
      setSearchResults(data);
      console.log("Fetched courses:", data);

    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, [year, semester]);

  function clearAll() {
    if (confirm("Remove all courses from your schedule?")) {
      setSelectedCourses([]);
    }
  }

  async function saveSchedule() {

    if (uniqueSelectedCourses.length === 0) {
      alert("You must add at least one course before saving.");
      return;
    }

    if (!scheduleName){
      alert("You must add a schedule name before saving.");
      return;
    }

    // Confirmation before saving
    const ok = confirm("Are you sure you want to save this schedule?");
    if (!ok) return;

    // Transform selectedCourses into DB format
    const courseMap = {};

    // selectedCourses currently has MULTIPLE BLOCKS
    // We collapse blocks by course_id
    selectedCourses.forEach(block => {
      if (!courseMap[block.course_id]) {
        courseMap[block.course_id] = {
          course_id: block.course_id,
          tutorial_id: null,
          colour: block.color.replace("#", "")
        };
      }

      if (block.type === "tutorial") {
        courseMap[block.course_id].tutorial_id = block.tutorial_id || null;
      }
    });

    const meRes = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include"
    });

    const meData = await meRes.json();

    if (!meData.user) {
      alert("You must be logged in to save a schedule.");
      return;
    }

    const payload = {
      schedule_name: scheduleName,
      program,
      user_email: meData.user.user_email, 
      courses: Object.values(courseMap)
    };


    const res = await fetch("/api/schedules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (data.success) {
      alert(`Schedule Saved Successfully!`);
      
      // RESET EVERYTHING
      setScheduleName("");
      setProgram("");
      setYear("");
      setSemester("");
      setSearchTerm("");
      setSearchResults([]);
      setSelectedCourses([]);
      return;
    } else {
      alert("Error saving schedule");
    }
  }

  return (
    <div className="cs-page">
      {/* Banner */}
      <section className="cs-hero">
        <h1>Create Your Course Schedule</h1>
        <p>
          Build your perfect semester schedule with University of Calgary
          courses and get feedback from fellow students.
        </p>
      </section>

      <section className="cs-main">
        {/* LEFT COLUMN */}
        <div className="cs-left">
          <div className="cs-card">
            <h2 className="cs-card-title">Schedule Details</h2>

            <label className="cs-field">
              <span>
                Schedule Name
              </span>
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
                placeholder="e.g., Computer Science"
              />
            </label>

            <label className="cs-field">
              <span>
                Year <span className="cs-required">*</span>
              </span>
              <select value={year} onChange={(e) => setYear(e.target.value)} disabled={selectedCourses.length > 0}>
                <option value="">Select year</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </label>

            <label className="cs-field">
              <span>
                Semester <span className="cs-required">*</span>
              </span>
              <select value={semester} onChange={(e) => setSemester(e.target.value)} disabled={selectedCourses.length > 0}>
                <option value="">Select semester</option>
                <option value="Fall">Fall</option>
                <option value="Winter">Winter</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
              </select>
            </label>
            {selectedCourses.length > 0 && (
              <p className="cs-warning-text">
                Remove all selected courses to change the Year or Semester.
              </p>
            )}
          </div>

          {/* Add Courses (EMPTY FOR NOW) */}
          <div className="cs-card">
            <h2 className="cs-card-title">Add Courses</h2>

            <label className="cs-field">
              <span>Search Courses</span>
              <input
                type="text"
                placeholder="Search courses…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={!year || !semester}
              />
            </label>

            {/* Search Results */}
            <div className="cs-search-results">
              {searchTerm && searchResults
                .filter(course => !selectedIds.has(course.course_id))  // << filter out already selected
                .filter(course =>
                  course.course_code.toLowerCase().includes(searchTerm.toLowerCase()) 
                )
                .map(course => (
                  <div
                    key={course.course_id}
                    className="cs-search-item"
                    onClick={() => addCourse(course)}
                  >
                    <div className="cs-course-code">{course.course_code}</div>
                    <div className="cs-course-title">{course.course_title}</div>
                  </div>
                ))
              }

              {/* If no results */}
              {searchTerm &&
                searchResults.filter(course =>
                  !selectedIds.has(course.course_id) &&
                  (
                    course.course_code.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                ).length === 0 && (
                  <p className="cs-no-courses">No matching courses found.</p>
              )}
            </div>

            <h3 className="cs-subheading" style={{ marginTop: "16px" }}>
              Selected Courses
            </h3>

            <ul className="cs-selected-list">
              {selectedCourses.length === 0 && (
                <li className="cs-no-courses">No courses added yet</li>
              )}

              {uniqueSelectedCourses.map((course) => (
                <li key={course.course_id} className="cs-selected-item">
                  <div>
                    <div className="cs-course-code">{course.course_code} </div>
                    <div className="cs-course-title">{course.course_title}</div>
                  </div>
                  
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
                <button type="button" className="cs-btn-danger"  onClick={clearAll}>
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
              <button type="button" className="cs-btn-primary" onClick={saveSchedule}>
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
