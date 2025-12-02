// commentForm.jsx
"use client";
import { useState } from "react";
import { addComment } from "./actions"; // server action
import { useRouter } from "next/navigation";

export default function CommentForm({ scheduleID, onAddComment, username }) {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState("");
  const [workload, setWorkload] = useState("");
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!scheduleID) {
      setError("Schedule ID is missing. Cannot post comment.");
      return;
    }

    if (commentText.trim() === "") return alert("No Comment Added!");
    if (difficulty.trim() === "") return alert("Missing Difficulty Rating!");
    if (workload.trim() === "") return alert("Missing Workload Rating!");


    const usernameToUse = username || "Anonymous";

    // prepare payload values
    const difficultyVal = difficulty === "" ? null : Number(difficulty);
    const workloadVal = workload === "" ? null : Number(workload);

    setIsSubmitting(true);
    try {
      // server action signature expected: addComment(username, workload, difficulty, scheduleID, commentText)
      const created = await addComment(
        usernameToUse,
        workloadVal,
        difficultyVal,
        scheduleID,
        commentText.trim()
      );

      //REFRESH THE ROUTE so server re-fetches updated comments
      router.refresh();


      // If server returns the created DB row, append it to UI
      if (created) {
        // Ensure created has fields your UI expects (Review_id, Comment, Difficulty_Rating, Workload_Rating, TimeStamp, username)
        if (typeof onAddComment === "function") {

        const newComment = {
          Review_id: created, // fixes now it should be the actual review id
          Comment: commentText.trim(),
          Difficulty_Rating: difficultyVal,
          Workload_Rating: workloadVal,
          TimeStamp: new Date().toLocaleString(),
          username: usernameToUse,
        };

          onAddComment(newComment);
        }
      } else {
        // fallback: if server doesn't return the row, build a local object that matches UI shape
        const fallback = {
          Review_id: Date.now(), // temporary id
          Comment: commentText.trim(),
          Difficulty_Rating: difficultyVal,
          Workload_Rating: workloadVal,
          TimeStamp: new Date().toLocaleString(),
          username: usernameToUse,
        };
        if (typeof onAddComment === "function") onAddComment(fallback);
      }

      // clear form
      setDifficulty("");
      setWorkload("");
      setCommentText("");
    } catch (err) {
      console.error("Failed to persist comment:", err);
      setError("Failed to post comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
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

      <textarea
        className="form-textarea"
        placeholder="Write your comment..."
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
      />

      <div className="form-actions">
        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Posting..." : "Post"}
        </button>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
    </form>
  );
}


