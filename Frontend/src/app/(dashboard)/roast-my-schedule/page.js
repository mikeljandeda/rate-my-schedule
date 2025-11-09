"use client";
import './roast-my-schedule.css';

export default function RoastMySchedulePage() {
  return (
    <main className="roast-my-schedule-container">

      <div className="post">
        <form className="search-bar">
          <input
            type="search"
            name="q"
            placeholder="Search For Schedule"
            className="search-input"
          />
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
            <img src="/assets/book.svg" alt="" />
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
          <button className="icon-button" aria-label="Like post">
            <img src="/assets/book.svg" alt="" />
          </button>

          <button className="icon-button" aria-label="Share post">
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>

      <div className="lastpost">
        <h1>Here is the last post!</h1>

        <div className="icon-container">
          <button className="icon-button" aria-label="Like post">
            <img src="/assets/book.svg" alt="" />
          </button>

          <button className="icon-button" aria-label="Share post">
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>
    </main>
  );
}
