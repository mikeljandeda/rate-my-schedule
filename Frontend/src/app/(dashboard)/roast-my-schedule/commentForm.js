
"use client";
import { useState } from "react";

export default function CommentForm({ onAddComment }) {
  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [workload, setWorkload] = useState("");
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim() === "") return;

    const newComment = {
      id: Date.now(),
      name: name.trim() || "Anonymous",
      overall: null,
      difficulty: difficulty === "" ? null : Number(difficulty),
      workload: workload === "" ? null : Number(workload),
      comment: comment.trim(),
      date: new Date().toLocaleString(),
      timeAgo: "Just now",
    };

    onAddComment(newComment);

    setName("");
    setDifficulty("");
    setWorkload("");
    setComment("");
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
        <button type="submit" className="button-primary">Post</button>
      </div>
    </form>
  );
}


