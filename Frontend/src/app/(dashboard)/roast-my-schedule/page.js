"use client";
import './roast-my-schedule.css';
import { useState } from "react";


export default function RoastMySchedulePage() {

  const [query, setQuery] = useState("");

  return (
    <main className="roast-my-schedule-container">

      <div className="post">
        <form className="search-bar">
          {/* <img src="/assets/search-svgrepo-com.svg" alt="search icon" className="search-icon"/> */}

          <input
            type="search"
            name="q"
            placeholder="Search For Schedule"
            className="search-input"

            value={query}

            /* hide the search icon when taking input */
            onChange={(e) => setQuery(e.target.value)}
          />

          {query === "" && (
            <img
              src="/assets/search-svgrepo-com.svg"
              alt="search icon"
              className="search-icon"
            />
          )}

        </form>

        <h1>Here is the Post section!</h1>

        {/* Icon container pinned inside this post (bottom-left) */}
        <div className="icon-container" aria-hidden={false}>
          <button
            className="icon-button"
            aria-label="book icon"
            title="Book"
            onClick={() => console.log('book clicked')}
          >
            <img src="/assets/book.svg" alt=""/>
          </button>

          <button
            className="icon-button"
            aria-label="comment post"
            title="Comment"
            onClick={() => console.log('comment clicked')}
          >
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>

      <div className="post">
        <h1>Here is another post!</h1>

        <div className="icon-container">
          <button className="icon-button" aria-label="Book">
            <img src="/assets/book.svg" alt="" />
          </button>

          <button className="icon-button" aria-label="Comment">
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>

      <div className="lastpost">
        <h1>Here is the last post!</h1>

        <div className="icon-container">
          <button className="icon-button" aria-label="Book">
            <img src="/assets/book.svg" alt="" />
          </button>

          <button className="icon-button" aria-label="Comment">
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>
    </main>
  );
}
