"use client";

import React from "react";
import "./Schedule.css";

const dayToColumn = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
};

function convertTimeToRow(timeStr) {
  const [hour, minute] = timeStr.split(":").map(Number);
  const base = 8; // 8am grid start
  return (hour - base) + 2; // +2 because row 1 is day headers
}

export default function Schedule({ courses }) {
  return (
    <div className="schedule-wrapper">
      <h3 className="schedule-title">Weekly Schedule</h3>

      <div className="schedule-container">

        {/* Time labels OUTSIDE the grid */}
        <div className="time-labels-column">
          {[...Array(14)].map((_, i) => {
            const hour = 8 + i;
            const label = `${hour <= 12 ? hour : hour - 12}${hour < 12 ? "am" : "pm"}`;
            return (
              <div key={i} className="time-label-outside">
                {label}
              </div>
            );
          })}
        </div>

        {/* MAIN SCHEDULE GRID */}
        <div className="schedule-grid">

            {/* Day headers */}
            <div className="day-header">Mon</div>
            <div className="day-header">Tue</div>
            <div className="day-header">Wed</div>
            <div className="day-header">Thu</div>
            <div className="day-header">Fri</div>

            {/* Background grid cells */}
            {[...Array(13)].map((_, row) =>
                [...Array(5)].map((_, col) => (
                    <div
                        key={`cell-${row}-${col}`}
                        className="grid-cell"
                        style={{
                            gridColumn: col + 1,
                            gridRow: row + 2
                        }}
                    ></div>
                ))
            )}

            {/* Course blocks */}
            {courses.map((cls, idx) => (
                <div
                key={idx}
                className={`class-block course-${cls.color}`}
                style={{
                    gridColumn: dayToColumn[cls.day],
                    gridRow: `${convertTimeToRow(cls.start)} / ${convertTimeToRow(cls.end)}`
                }}
                >
                <strong>{cls.course}</strong>
                <div>{cls.start} – {cls.end}</div>
                <div className="location">{cls.location}</div>
                </div>
            ))}

        </div>
      </div>
    </div>
  );
}
