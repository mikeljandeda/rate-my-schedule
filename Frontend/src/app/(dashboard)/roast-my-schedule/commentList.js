import { useState } from "react";
import Comment from "./comment";
import CommentForm from "./commentForm";

export default function CommentList() {
  const [comments, setComments] = useState([]);

  const addComment = (newComment) => {
    setComments((prev) => [newComment, ...prev]); // newest on top
  };

  return (
    <div className="comment-list-section">
        <h1 id="comment-section-header">Roast My Schedule🔥</h1>
        <CommentForm onAddComment={addComment} />

        <div className="comments-container">
            {comments.length === 0 ? (
            <p className="no-comments">No comments yet.</p>
            ) : (
            comments.map((c) => <Comment key={c.id} comment={c} />)
            )}
      </div>
    </div>
  );
}
