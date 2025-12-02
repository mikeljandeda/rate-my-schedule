"use client";
import "./roast-my-schedule.css";
import { useState } from "react";

import Post from "./post";


export default function RoastMySchedulePageClient({posts, username}) {


  // open/close post form button
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const openForm = () => setIsFormOpen(true);
//   const closeForm = () => setIsFormOpen(false);

  // add new post at the top
//   const handleAddPost = (newPost) => {
//     setPosts((prev) => [newPost, ...prev]);
//   };

  return (
    <main className="roast-my-schedule-container">
      {/* Search bar */}
      {/* <div>
        <form className="search-bar" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            name="q"
            placeholder="Search For Schedule"
            className="search-input"
          />
          <img src="/assets/search-svgrepo-com.svg" alt="search icon" className="search-icon" />
        </form>
      </div> */}

      {/* Feed: map posts array to Post components */}
      <div className="feed-grid">
        {posts.reverse().map((p, idx) => {
          const isLast = idx === posts.length - 1; // check if it is the last post
          return <Post key={idx} post={p} isLast={isLast} username={username} />;
        })}
      </div>

      {/* Floating Add Post button (bottom-right) */}
      {/* <button onClick={openForm} title="New Post" className="floating-add-post">
        + New Post
      </button> */}

      {/* Post form modal */}
      {/* {isFormOpen && <PostForm onAddPost={handleAddPost} onClose={closeForm} />} */}
    </main>
  );
}
