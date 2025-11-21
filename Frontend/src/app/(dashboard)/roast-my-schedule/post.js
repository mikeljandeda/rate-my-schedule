// Post.jsx
"use client";
import { useState } from "react";
import CommentList from "./commentList";
import Modal from "./modal";

export default function Post({ post, isLast = false }) {
  // use to toggle the comments on and off
  const [showComments, setShowComments] = useState(false);
  const toggleComments = () => setShowComments((s) => !s); //flip the state when clicked

  return (
    <div className={isLast ? "lastpost" : "post"}>     {/* If it is last post then use the css for the last post */}

      {/* Post header */}
      <div className="post-header">
        <div>
          <div className="post-meta">{post.name || "Anonymous"}</div>
          <h1 className="post-title">{post.title}</h1>
        </div>
        {post.date && <div className="post-date">{post.date}</div>}
      </div>

      {/* display caption / schedule */}
      {post.caption && <p className="post-caption">{post.caption}</p>}
      {post.schedule && <pre className="post-schedule">{post.schedule}</pre>}

      {/* Icon container pinned inside this post (bottom-left) this include the comment and the saved option */}
      <div className="icon-container" aria-hidden={false}>

        {/*Book Icon for saving the Post*/}
        <button className="icon-button" title="Book" onClick={() => console.log("book clicked")}>
          <img src="/assets/book.svg" alt="book icon" />
        </button>

        {/*Comment Icon for commenting */}
        <button className={`icon-button ${showComments ? "active" : ""}`} title="Comment" onClick={toggleComments}>
          <img src="/assets/comment-2-svgrepo-com.svg" alt="comment icon" />
        </button>
      </div>

      {/* Comment list for this post (mounted when toggled) */}

      {showComments && (<Modal onClose={toggleComments}> <CommentList /> </Modal> )}
    </div>
  );
}