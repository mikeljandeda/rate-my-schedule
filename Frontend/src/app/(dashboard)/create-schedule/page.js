"use client";

import Schedule from "../../../components/Schedule";
import { useState } from "react";


export default function CreateSchedulePage() {
  
  const courses = [
    { course: "CPSC 231", day: "Monday", start: "09:00", end: "10:00", location: "ICT 122", color: "blue" },
    { course: "MATH 265", day: "Monday", start: "11:00", end: "12:00", location: "MS 160", color: "green" },
    { course: "CHEM 201", day: "Thursday", start: "14:00", end: "15:00", location: "SB 103", color: "yellow" },
  ];

  return (
    <div>
      <h1>Create My Schedule</h1>
      <p>Build your weekly schedule here.</p>

      <Schedule courses={courses} />
    </div>
  );
}
