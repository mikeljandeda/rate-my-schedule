"use client";

import React from "react";
import "./dashboardSchedule.css";

/* ---------- Helpers ---------- */
const DAY_TO_COLUMN = {
  M: 2,
  T: 3,
  W: 4,
  R: 5,
  F: 6,
};

// 8:00 AM (8 * 60 = 480 minutes) is the start of the schedule. This is grid line 2.
const BASE_HOUR_GRID_LINE = 2;
const BASE_HOUR_MINUTES = 8 * 60; 

// Converts "HH:MM" → "h:MM AM/PM"
function formatTo12Hour(time24) {
  if (!time24) return "";

  const [hourStr, minute] = time24.split(":");
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";

  if (hour === 0) hour = 12;
  else if (hour > 12) hour -= 12;

  return `${hour}:${minute} ${ampm}`;
}

/**
 * Calculates the starting grid line number based on minutes elapsed since 8:00 AM.
 * Each minute is considered a grid unit (requires CSS adjustment).
 */
function timeToGridLine(timeStr) {
  if (!timeStr) return BASE_HOUR_GRID_LINE;

  const [hour, minute] = timeStr.split(":").map(Number);
  const totalMinutes = hour * 60 + minute;

  // Minutes elapsed since 8:00 AM (e.g., 8:30 is 30, 9:00 is 60)
  const minutesElapsed = totalMinutes - BASE_HOUR_MINUTES;

  // Returns the starting grid line: Base (2) + Minutes Elapsed
  return BASE_HOUR_GRID_LINE + minutesElapsed;
}

/**
 * Calculates the required grid span based on the class duration in minutes.
 */
function calculateDurationSpan(startTimeStr, endTimeStr) {
  if (!startTimeStr || !endTimeStr) return 60; // Default to 1 hour if times are missing

  const [startH, startM] = startTimeStr.split(":").map(Number);
  const [endH, endM] = endTimeStr.split(":").map(Number);

  const totalStartMinutes = startH * 60 + startM;
  const totalEndMinutes = endH * 60 + endM;

  // The span is the duration in minutes.
  return totalEndMinutes - totalStartMinutes;
}

function getColumnsForDays(dayStr) {
  if (!dayStr) return [];
  return dayStr.split("").map(d => DAY_TO_COLUMN[d]).filter(Boolean);
}

/* ---------- Weekly Schedule ---------- */
function WeeklySchedule({ courses }) {
  const days = ["M", "T", "W", "R", "F"];
  const hours = Array.from({ length: 14 }, (_, i) => 8 + i); // 8am–21pm

  return (
    <div className="ds-schedule-wrapper">
      <div className="ds-schedule-grid">
        <div className="ds-header-empty" />

        {/* Day headers: ROW 1 */}
        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day, idx) => (
          <div key={day} className="ds-day-header" style={{ gridColumn: idx + 2, gridRow: 1 }}>
            {day}
          </div>
        ))}

        {/* Time cells and hourly slots */}
        {hours.map((hour, rowIdx) => {
          // Calculate the starting grid line for this hour (8:00 is 2, 9:00 is 62, etc.)
          const startGridLine = timeToGridLine(`${hour}:00`); 
          
          const labelHour = hour <= 12 ? hour : hour - 12;
          const ampm = hour < 12 ? "AM" : "PM";

          return (
            <React.Fragment key={hour}>
              <div 
                className="ds-time-cell" 
                style={{ 
                  gridColumn: 1, 
                  // NEW: Span 60 minute-rows to cover one hour
                  gridRow: `${startGridLine} / span 60` 
                }}
              >
                {labelHour}:00 {ampm}
              </div>
              {days.map((_, colIdx) => (
                <div 
                  key={`${hour}-${colIdx}`} 
                  className="ds-slot-cell" 
                  style={{ 
                    gridColumn: colIdx + 2, 
                    // NEW: Span 60 minute-rows to cover one hour and create the hourly line
                    gridRow: `${startGridLine} / span 60` 
                  }} 
                />
              ))}
            </React.Fragment>
          );
        })}

        {/* Courses + Tutorials (Using new minute-based placement) */}
        {courses.map((cls, idx) => {
          const allBlocks = [cls];
          if (cls.tutorial) allBlocks.push(cls.tutorial);

          return allBlocks.map((block, bIdx) => {
            const cols = getColumnsForDays(block.day);
            const color = "#" + cls.colour; 
            
            // NEW: Calculate Start Grid Line and Duration Span
            const startGridLine = timeToGridLine(block.start);
            const durationSpan = calculateDurationSpan(block.start, block.end);

            return cols.map(col => (
              <div
                key={`${idx}-${bIdx}-${col}`}
                className="ds-class-block"
                style={{
                  gridColumn: col,
                  // NEW: Use the calculated start line and span
                  gridRow: `${startGridLine} / span ${durationSpan}`, 
                  backgroundColor: color,
                  justifyContent: "flex-start",
                  paddingTop: "4px",
                }}
              >
                <div className="ds-class-title">{block.CourseCode}</div>
                <div className="ds-class-time">
                  {formatTo12Hour(block.start)} – {formatTo12Hour(block.end)}
                </div>
              </div>
            ));
          });
        })}
      </div>
    </div>
  );
}

/* ---------- Main Schedule Component ---------- */
export default function Schedule({ schedule }) {
  return (
    <div className="ds-page">
      <section className="ds-main">
        <div className="ds-card ds-schedule-card" style={{ position: "relative" }}>
          <div className="ds-card-header">
            <h2 className="ds-card-title">{schedule.schedule_name}</h2>
            <div className="ds-timestamp">
              Created at: {new Date(schedule.created_at).toLocaleString()}
            </div>
          </div>


          <WeeklySchedule courses={schedule.courses} />

          {/* Ratings Box */}
          <div className="ds-rating-box">
            <div className="ds-rating-item">
              ⭐️ Overall Rating: {Number(schedule.Overall_Ratings).toFixed(1)}
            </div>
            <div className="ds-rating-item">
              📈 Avg Difficulty: {Number(schedule.Avg_Difficulty_Rating).toFixed(1)}
            </div>
            <div className="ds-rating-item">
              🧠 Avg Workload: {Number(schedule.Avg_Workload_Rating).toFixed(1)}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

