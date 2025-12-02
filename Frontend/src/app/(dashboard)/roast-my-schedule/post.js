// Post.jsx
"use client";
import { useState } from "react";
import CommentList from "./commentList";
import Modal from "./modal";
import Image from "next/image";
import Schedule from "@/components/dashboardSchedule";



export default function Post({ post, isLast = false, username }) {
  // use to toggle the comments on and off
  const [showComments, setShowComments] = useState(false);
  const toggleComments = () => setShowComments((s) => !s); //flip the state when clicked

  //Get the first letter of the Username, make it upper case for the icon
  const avatarInitial = String(post.user_name).trim().charAt(0).toUpperCase() || "A";

  return (
    <div className={isLast ? "lastpost" : "post"}>     {/* If it is last post then use the css for the last post */}

      {/* Post header */}
      {/* <div className="post-header">

        <div className="post-header-left">
          <div className="post-meta">{post.user_name || "Anonymous"}</div>
          <h4 className="post-title">{post.schedule_name}</h4>
        </div>
        <div className="post-date">{new Date(post.created_at).toLocaleString()}</div>

      </div> */}
      {/* Post header */}
      <div className="post-header">
        <div className="post-header-left">
          {/* Avatar to the left of the username */}
          <div className="post-avatar" aria-hidden>
            <span className="post-avatar-initial">{avatarInitial}</span>
          </div>

          <div className="post-meta-stack">
            <div className="post-meta">{post.user_name || "Anonymous"}</div>
            <h4 className="post-title">{"Schedule: " + post.schedule_name}</h4>
          </div>
        </div>

        {/* timestamp on the right */}
        <div className="post-date">{post.created_at ? new Date(post.created_at).toLocaleString() : ""}</div>
      </div>


      {/* To do: display schedule */}
      {/* {post.schedule && <pre className="post-schedule">{post.courses}</pre>} */}

      <Schedule schedule={post}/>

      {/* Icon container pinned inside this post (bottom-left) this include the comment and the saved option */}
      <div className="icon-container" aria-hidden={false}>

        {/*Book Icon for saving the Post*/}
        <button className="icon-button" title="Book" onClick={() => window.open('https://calendar.ucalgary.ca/courses', '_blank', 'noopener,noreferrer')}>
          <Image src="/assets/book.svg" alt="book icon" width={40} height={40}/>
        </button>

        {/*Comment Icon for commenting */}
        <button className={`icon-button ${showComments ? "active" : ""}`} title="Comment" onClick={toggleComments}>
          <Image src="/assets/comment-2-svgrepo-com.svg" alt="comment icon" width={40} height={40} />
        </button>
      </div>

      {/* Comment list for this post (mounted when toggled) */}


      {showComments && (<Modal onClose={toggleComments}> <CommentList initialComments={post.Reviews} username={username} scheduleID={post.schedule_id}/> </Modal> )}
    </div>
  );
}