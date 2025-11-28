"use client";
import "./roast-my-schedule.css";
import { useState } from "react";

import Post from "./post";
import PostForm from "./postForm";

// initial sample posts
const initialPosts = [
  {
    id: 1,
    name: "Bob",
    title: "Here is the Post section!",
    caption: "This is the example first post's caption. It shows how a real post looks.",
    schedule: "Mon: 9-11 Study\nTue: 10-12 Gym",
    date: "Nov 20, 2025"
  },
  {
    id: 2,
    name: "John",
    title: "Another post",
    caption: "Second sample caption for the feed.",
    schedule: "",
    date: "Nov 19, 2025"
  }
];

export default function RoastMySchedulePage() {
  const [posts, setPosts] = useState(initialPosts);

  // open/close post form button
  const [isFormOpen, setIsFormOpen] = useState(false);
  const openForm = () => setIsFormOpen(true);
  const closeForm = () => setIsFormOpen(false);

  // add new post at the top
  const handleAddPost = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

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
        {posts.map((p, idx) => {
          const isLast = idx === posts.length - 1; // check if it is the last post
          return <Post key={p.id} post={p} isLast={isLast} />;
        })}
      </div>

      {/* Floating Add Post button (bottom-right) */}
      <button onClick={openForm} title="New Post" className="floating-add-post">
        + New Post
      </button>

      {/* Post form modal */}
      {isFormOpen && <PostForm onAddPost={handleAddPost} onClose={closeForm} />}
    </main>
  );
}
