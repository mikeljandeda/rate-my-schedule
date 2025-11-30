
"use client";
import Image from "next/image";
import { useState } from "react";
import { setFlag } from "./actions";

/* A single comment */
export default function Comment({ comment }) {

  const id = comment.Review_id;

  const [flagged, setFlagged] = useState(!!comment.Report_Flag);
  const [showMessage, setShowMessage] = useState(false);
  const [processing, setProcessing] = useState(false);


  //need to be async for the db stuff 
  const handleFlag = async (e) => {
    e.stopPropagation();
    if (processing || flagged) return;

    setProcessing(true);

    try {
      // call server action to persist flag to DB
      // server action signature: setFlag(commentID)
      await setFlag(id);

      // server succeeded -> update local UI
      setFlagged(true);
      setShowMessage(true);

      // inform parent (optional; useful so parent can update its list)
      // if (typeof onFlag === "function") onFlag(id, { flagged: true });

      // hide message after 3s
      setTimeout(() => setShowMessage(false), 3000);
    } catch (err) {
      console.error("Failed to flag comment:", err);
      // show failure message briefly
      setShowMessage(true);
      // optionally show different text or color for failure; here we reuse but you can extend
      setTimeout(() => setShowMessage(false), 3000);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <article className="comment-card">
      {/* flag button */}
      <button
        className="comment-flag-btn"
        onClick={handleFlag}
        disabled={flagged}
        title={flagged ? "Comment flagged" : (processing ? "Flagging..." : "Flag comment")}

      >
        <Image src="/assets/flag-2-svgrepo-com.svg" alt="Flag" width={18} height={18} />
      </button>

      {/* message area */}
      {showMessage && (
        <div className="flag-message">
          {flagged ? "Comment flagged" : "Failed to flag (try again)"}
        </div>
      )}

      {/* main meta row */}
      <div className="comment-meta-row">
        {/* avatar left (smaller, top aligned) */}
        <div className="comment-avatar comment-avatar--small" aria-hidden>
          <span className="comment-avatar-initial">{comment.username ? comment.username[0] : "U"}</span>
        </div>

        {/* name + time stacked (to the right of avatar) */}
        <div className="comment-meta-stack">
          <div className="comment-author">{comment.username || "Unknown"}</div>
          {/* Need to fix this todo: make a date object in react */}
          <div className="comment-time">{new Date(comment.TimeStamp).toLocaleString()}</div>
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
