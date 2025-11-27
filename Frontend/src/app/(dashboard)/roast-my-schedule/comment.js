
"use client";
import Image from "next/image";
import { useState } from "react";

/* A single comment */
export default function Comment({ comment, onFlag }) {
  const [flagged, setFlagged] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const handleFlag = (e) => {
    e.stopPropagation();
    if (flagged) return;
    setFlagged(true);
    setShowMessage(true);
    if (typeof onFlag === "function") onFlag(comment.id);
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
          <span className="comment-avatar-initial">{comment.name ? comment.name[0] : "U"}</span>
        </div>

        {/* name + time stacked (to the right of avatar) */}
        <div className="comment-meta-stack">
          <div className="comment-author">{comment.name || "Unknown"}</div>
          <div className="comment-time">{comment.timeAgo || comment.date}</div>
        </div>

        {/* ratings (pushed to the right) */}
        <div className="comment-ratings" role="list" aria-label="ratings">
          <div className="rating-pill">Overall: {comment.overall}/5</div>
          <div className="rating-pill">Difficulty: {comment.difficulty}/5</div>
          <div className="rating-pill">Workload: {comment.workload}/5</div>
        </div>
      </div>

      {/* comment body */}
      <p className="comment-text">{comment.comment}</p>
    </article>
  );
}
