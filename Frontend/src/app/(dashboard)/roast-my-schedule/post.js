// Post.jsx
"use client";
import { useState } from "react";
import CommentList from "./commentList";
import Modal from "./modal";
import Image from "next/image";


/*

post.username
post.reviews
post.courses
post.difficulty_rating
post.workload_rating
post.overall_rating
post.timestamp
post.title

schedules[i].courses = fetched_courses;
      schedules[i].Reviews = fetched_reviews;
      schedules[i].Overall_Ratings = review_avg[0].Overall_Rating;
      schedules[i].Avg_Difficulty_Rating = review_avg[0].Avg_Difficulty_Rating;
      schedules[i].Avg_Workload_Rating = review_avg[0].Avg_Workload_Rating;


*/

export default function Post({ post, isLast = false }) {
  // use to toggle the comments on and off
  const [showComments, setShowComments] = useState(false);
  const toggleComments = () => setShowComments((s) => !s); //flip the state when clicked

  return (
    <div className={isLast ? "lastpost" : "post"}>     {/* If it is last post then use the css for the last post */}

      {/* Post header */}
      <div className="post-header">
        <div>
          <div className="post-meta">{post.user_name || "Anonymous"}</div>
          <h4 className="post-title">{post.schedule_name}</h4>
        </div>
        {/*todo need to convert this to React object */}
        {/* {post.created_at && <div className="post-date">{new Date(post.created_at).toLocaleString()}</div>} */}

        <div className="post-date">{new Date(post.created_at).toLocaleString()}</div>

      </div>

      {/* display caption / schedule */}
      {/* {post.caption && <p className="post-caption">{post.caption}</p>} */}
      {/* {post.schedule && <pre className="post-schedule">{post.courses}</pre>} */}

      {/* Icon container pinned inside this post (bottom-left) this include the comment and the saved option */}
      <div className="icon-container" aria-hidden={false}>

        {/*Book Icon for saving the Post*/}
        <button className="icon-button" title="Book" onClick={() => console.log("book clicked")}>
          <Image src="/assets/book.svg" alt="book icon" width={40} height={40}/>
        </button>

        {/*Comment Icon for commenting */}
        <button className={`icon-button ${showComments ? "active" : ""}`} title="Comment" onClick={toggleComments}>
          <Image src="/assets/comment-2-svgrepo-com.svg" alt="comment icon" width={40} height={40} />
        </button>
      </div>

      {/* Comment list for this post (mounted when toggled) */}


      {showComments && (<Modal onClose={toggleComments}> <CommentList initialComments={post.Reviews}/> </Modal> )}
    </div>
  );
}