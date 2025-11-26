"use client";
import Image from "next/image";
import { useState } from "react";


/* A single comment */
export default function Comment({ comment, onToggleFlag }) {

    const [flagged, setFlagged] = useState(!!comment.flagged);

    //Call this function when the flag is clicked
    const toggleFlag = (e) => {
      e.stopPropagation(); // avoid bubbling if parent has click handlers
      const next = !flagged;
      setFlagged(next);
      // inform parent if they provided a handler (useful to persist on server)
      if (typeof onToggleFlag === "function") onToggleFlag(comment.id, next);
  };

  return (
    <article className="comment-card" data-flagged={flagged ? "true" : "false"}>

      <button
        className="comment-flag-btn"
        onClick={toggleFlag}
        aria-pressed={flagged}
        aria-label={flagged ? "Unflag comment" : "Flag comment"}
        title={flagged ? "Unflag comment" : "Flag comment"}
      >
        <Image src="/assets/flag-2-svgrepo-com.svg" alt="Flag" width={20} height={20} />
      </button>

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
