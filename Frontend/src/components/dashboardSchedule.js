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

function timeToRow(timeStr) {
  const [hour] = timeStr.split(":").map(Number);
  const baseHour = 8; // 8AM is first row
  return hour - baseHour + 2; // +2 because row 1 is day header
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

        {/* Day headers */}
        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day, idx) => (
          <div key={day} className="ds-day-header" style={{ gridColumn: idx + 2, gridRow: 1 }}>
            {day}
          </div>
        ))}

        {/* Time cells */}
        {hours.map((hour, rowIdx) => {
          const row = rowIdx + 2;
          const labelHour = hour <= 12 ? hour : hour - 12;
          const ampm = hour < 12 ? "AM" : "PM";

          return (
            <React.Fragment key={hour}>
              <div className="ds-time-cell" style={{ gridColumn: 1, gridRow: row }}>
                {labelHour}:00 {ampm}
              </div>
              {days.map((_, colIdx) => (
                <div key={`${hour}-${colIdx}`} className="ds-slot-cell" style={{ gridColumn: colIdx + 2, gridRow: row }} />
              ))}
            </React.Fragment>
          );
        })}

        {/* Courses + Tutorials */}
        {courses.map((cls, idx) => {
          const allBlocks = [cls];
          if (cls.tutorial) allBlocks.push(cls.tutorial);

          return allBlocks.map((block, bIdx) => {
            const cols = getColumnsForDays(block.day);
            const color = "#" + cls.colour; // always use parent color + add #

            return cols.map(col => (
              <div
                key={`${idx}-${bIdx}-${col}`}
                className="ds-class-block"
                style={{
                  gridColumn: col,
                  gridRow: `${timeToRow(block.start)} / ${timeToRow(block.end)}`,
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

