"use client";
import { useState } from "react";
import Comment from "./comment";
import CommentForm from "./commentForm";

export default function CommentList({initialComments, username, scheduleID}) {

  const [comments, setComments] = useState(initialComments ?? []);

  //Probably want to call a addComment in database to add comment here
  // called by CommentForm after successful DB insert
  const addCommentToList = (newComment) => {
    console.log("Test to see if createdComment is null: ", newComment);
    console.log("Test to see if createdComment is null: ", newComment.Review_id);
    console.log("Test to see if createdComment is null: ", newComment.username);
    console.log("Test to see if createdComment is null: ", newComment.Comment);


    // put at top
    setComments((prev) => [newComment, ...prev]);
  };

  return (
    <section>
      <div className="comment-list-section comment-list-section--fullwidth">
        <h1>Roast My Schedule🔥</h1>

        {/* <CommentForm onAddComment={addComment} /> */}
        <CommentForm scheduleID={scheduleID} onAddComment={addCommentToList} username={username}/>

        <div className="comments-scroll-area">
          {comments.length === 0 ? (
            <p>No comment yet.</p>
          ) : (
            comments.map((c, idx) => (
              //new
              <div key={idx}>
                <Comment comment={c} />
                {idx !== comments.length - 1 && <div className="comment-divider" />}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
