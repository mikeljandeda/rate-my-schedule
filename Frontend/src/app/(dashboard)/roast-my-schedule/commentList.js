"use client";
import { useState } from "react";
import Comment from "./comment";
import CommentForm from "./commentForm";

export default function CommentList({initialComments}) {
  // const [comments, setComments] = useState([
  //   {
  //     id: 1,
  //     name: "Bob",
  //     overall: 4.5,
  //     difficulty: 3,
  //     workload: 3,
  //     comment:
  //       "Impressively detailed and well thought out. You’ve clearly put effort into organizing your time, and it shows great balance between productivity and rest. Very solid schedule!",
  //     date: "10h ago",
  //     timeAgo: "10h ago",
  //   },
  //   {
  //     id: 2,
  //     name: "John",
  //     overall: 4,
  //     difficulty: 3,
  //     workload: 4,
  //     comment:
  //       "Overall, a strong and well-structured schedule. It’s clear you’ve planned with purpose, though I feel like there’s no room for breathing space. A few tweaks and it should be perfect!",
  //     date: "3h ago",
  //     timeAgo: "3h ago",
  //   },
  // ]);

  const [comments, setComments] = useState(initialComments);

  //Probably want to call a addComment in database to add comment here
  // const addComment = (newComment) => {
  //   setComments((prev) => [newComment, ...prev]);
  // };

  return (
    <section>
      <div className="comment-list-section comment-list-section--fullwidth">
        <h1>Roast My Schedule🔥</h1>

        {/* <CommentForm onAddComment={addComment} /> */}
        <CommentForm scheduleID={initialComments.schedule_id}/>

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
