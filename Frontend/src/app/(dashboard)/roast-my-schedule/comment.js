
"use client";
import Image from "next/image";
import { useState } from "react";

/* A single comment */
export default function Comment({ comment, onFlag }) {
  const [flagged, setFlagged] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  //need to be async for the db stuff 
  const handleFlag = (e) => {
    e.stopPropagation();
    if (flagged) return;
    setFlagged(true);
    setShowMessage(true);
    //don't have id yet but need to put set flag fucntion here!
    // if (typeof onFlag === "function") onFlag(comment.id);   
    setTimeout(() => setShowMessage(false), 3000);
  };

  return (
    <article className="comment-card">
      {/* flag button */}
      <button
        className="comment-flag-btn"
        onClick={handleFlag}
        disabled={flagged}
        title={flagged ? "Comment flagged" : "Flag comment"}
      >
        <Image src="/assets/flag-2-svgrepo-com.svg" alt="Flag" width={18} height={18} />
      </button>

      {showMessage && <div className="flag-message">Comment flagged</div>}

      {/* main meta row */}
      <div className="comment-meta-row">
        {/* avatar left (smaller, top aligned) */}
        <div className="comment-avatar comment-avatar--small" aria-hidden>
          <span className="comment-avatar-initial">{comment.username ? comment.username[0] : "U"}</span>
        </div>

        {/* name + time stacked (to the right of avatar) */}
        <div className="comment-meta-stack">
          <div className="comment-author">{comment.username || "Unknown"}</div>
          {/* Need to fix this todo: make a data object in react */}
          {/* <div className="comment-time">{comment.timeAgo || comment.date}</div> */}
        </div>

        {/* ratings (pushed to the right) */}
        <div className="comment-ratings" role="list" aria-label="ratings">
          <div className="rating-pill">Overall: {(comment.Difficulty_Rating + comment.Workload_Rating)/2}/5</div>
          <div className="rating-pill">Difficulty: {comment.Difficulty_Rating}/5</div>
          <div className="rating-pill">Workload: {comment.Workload_Rating}/5</div>
        </div>
      </div>

      {/* comment body */}
      <p className="comment-text">{comment.Comment}</p>
    </article>
  );
}
