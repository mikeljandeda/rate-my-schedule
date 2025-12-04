"use client";
import "./roast-my-schedule.css";
import { useState } from "react";

import Post from "./post";


export default function RoastMySchedulePageClient({posts, username}) {


  return (
    <main className="roast-my-schedule-container">

      {/* Feed: map posts array to Post components */}
      <div className="feed-grid">
        {posts.reverse().map((p, idx) => {
          const isLast = idx === posts.length - 1; // check if it is the last post
          return <Post key={idx} post={p} isLast={isLast} username={username} />;
        })}
      </div>

    </main>
  );
}
