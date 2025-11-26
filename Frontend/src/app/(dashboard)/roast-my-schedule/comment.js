"use client";
import Image from "next/image";
import { useState } from "react";


/* A single comment */
export default function Comment({ comment, onFlag }) {

  const [flagged, setFlagged] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

    const handleFlag = (e) => {
      e.stopPropagation();
      if (flagged) return;          // guard: if already flagged, do nothing
      setFlagged(true);             // mark as flagged locally (prevents further clicks)
      setShowMessage(true);         // show the "Comment flagged" message

    // optionally inform parent (API save, analytics, etc.)
    if (typeof onFlag === "function") onFlag(comment.id);

    // auto-hide the message after 3 seconds (optional)
    setTimeout(() => setShowMessage(false), 3000);
  };

  return (
    <article className="comment-card">

      {/* flag button anchored to top-right; disabled once clicked */}
      <button
        className="comment-flag-btn"
        onClick={handleFlag}
        disabled={flagged}
        title={flagged ? "Comment flagged" : "Flag comment"}
      >
        <Image src="/assets/flag-2-svgrepo-com.svg" alt="Flag" width={20} height={20} />
      </button>

      {/* Inline one-time message that appears after clicking the flag button */}
      {showMessage && <div className="flag-message">Comment Flagged!</div>}

      <div className="comment-meta-row">
        {/* For the Avatar */}
        <div className="comment-avatar">
          <span style={{fontSize: '0.85rem', color: '#3c6fb6', fontWeight: 800}}>
              {comment.name ? comment.name[0] : "U"}
          </span>
        </div>

        {/* For the username and timestamp*/}
        <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <div className="comment-author">{comment.name || "Unknown"}</div>
            <div className="comment-time">{comment.timeAgo || comment.date}</div>
          </div>
        </div>

        {/* Ratings  */}
        <div className="comment-ratings" role="list">
          <div className="rating-pill">Overall Ratings: {comment.overall}/5</div>
          <div className="rating-pill">Difficulty Ratings: {comment.difficulty}/5</div>
          <div className="rating-pill">Workload: {comment.workload}/5</div>
        </div>

        {/* Comment body  */}
        <p className="comment-text">{comment.comment}</p>
      </div>
    </article>
    
  );
}
