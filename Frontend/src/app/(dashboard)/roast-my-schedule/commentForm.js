"use client";
import { useState } from "react";
import { addComment } from "./actions";

export default function CommentForm({scheduleID}) {
  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [workload, setWorkload] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);


  //To do change this to async
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (comment.trim() === "") return;

    const newComment = {
      id: Date.now(),
      name: name.trim() || "Anonymous",
      overall: (Number(difficulty) + Number(workload))/2,
      difficulty: difficulty === "" ? null : Number(difficulty),
      workload: workload === "" ? null : Number(workload),
      comment: comment.trim(),
      date: new Date().toLocaleString(),
      timeAgo: "Just now",
    };

    // Optimistically update UI (keeps your current UX)
    // if (typeof onAddComment === "function") {
    //   try {
    //     onAddComment(newComment);
    //   } catch (err) {
    //     // just in case parent callback throws
    //     console.error("onAddComment handler threw:", err);
    //   }
    // }

    setName("");
    setDifficulty("");
    setWorkload("");
    setComment("");

     // Call server action to persist to DB
    setIsSubmitting(true);
    try {
      // arguments: username, workload, difficulty, overall, scheduleID, commentText
      await addComment(
        newComment.name,  //Remove this, not needed since it default to current user's username
        newComment.workload,
        newComment.difficulty,
        newComment.overall,   //Remove this when Michael pushed
        scheduleID,
        newComment.comment
      );
      // success: nothing else needed — optimistic UI already added it
    } catch (err) {
      console.error("Failed to persist comment:", err);
      setError("Failed to post comment. Please try again.");
      // Optionally: inform parent to remove optimistic comment or mark it failed.
    } finally {
      setIsSubmitting(false);
    }
    
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      {/* Name on its own row */}
      <div className="form-row--full">
        <input
          className="form-input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      {/* Ratings row: difficulty + workload side-by-side */}
      <div className="form-row--two">
        <input
          className="form-input form-input--small"
          type="number"
          placeholder="Difficulty (0-5)"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          min="0"
          max="5"
        />
        <input
          className="form-input form-input--small"
          type="number"
          placeholder="Workload (0-5)"
          value={workload}
          onChange={(e) => setWorkload(e.target.value)}
          min="0"
          max="5"
        />
      </div>

      {/* Textarea for the comment */}
      <textarea
        className="form-textarea"
        placeholder="Write your comment..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {/* Submit */}
      <div className="form-actions">
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Posting..." : "Post"}
        </button>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}

    </form>
  );
}


