"use client";
import Image from "next/image";
import { useState } from "react";
import "./admin.css";


//Sub Component for dealing with the flag for each Card Reviews
function FlaggedReviewCard({ title, id, onRemove, onResetFlag }) {
  const [optionsOpen, setOptionsOpen] = useState(false);

  //toggle Popover between open and close
  const toggleOptions = (e) => {
    e.stopPropagation();
    setOptionsOpen((s) => !s);
  };

  return (
    <div className="flagged-review-card" role="group" aria-labelledby={`card-${id}`}>
      <h3 id={`card-${id}`} style={{ margin: 0 }}>{title}</h3>

      {/* trash icon button - toggles popover */}
      <button
        className="remove-review-btn"
        onClick={toggleOptions}
        aria-haspopup="true"
        aria-expanded={optionsOpen}
        data-open={optionsOpen ? "true" : "false"} /* used by CSS filter */
        title={optionsOpen ? "Close options" : "Options"}
      >
        <Image src="/assets/trash.svg" alt="Remove Review" width={30} height={30} />
      </button>

      {/* popover showing actions */}
      {optionsOpen && (
        <div className="card-options" role="menu" aria-label="Review actions">

            {/* Call the function Remove Review when the button is clicked */}
          <button
            className="card-option-btn"
            role="menuitem"
            onClick={() => { onRemove && onRemove(id); setOptionsOpen(false); }}
          >
            Remove Review
          </button>

            {/* Call the function Reset Flag when the button is clicked */}
          <button
            className="card-option-btn"
            role="menuitem"
            onClick={() => { onResetFlag && onResetFlag(id); setOptionsOpen(false); }}
          >
            Reset Flag
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminPageClient({flaggedComments}) {
  // sample data: in a real app (need to fetch from database)
  const [reviews, setReviews] = useState([
    { id: 1, title: "Box 1 — flagged for spam" },
    { id: 2, title: "Box 2 — inappropriate language" },
  ]);

  //Function to handleRemove this will be called when the card option is clicked
  const handleRemove = (id) => {

    // replace with real deletion logic
    setReviews((prev) => prev.filter((r) => r.id !== id));
    console.log("Removed review", id);
  };

  //Function to handleReset flag this will be called when the option Reset flag is clicked
  const handleResetFlag = (id) => {

    // replace with real reset logic
    console.log("Reset flag for", id);
    // maybe display feedback to admin
  };

  return (
    <main>
        {/* Header */}
      <div className="admin-header">
        <div className="admin-header-greeting">
            <h1 className="admin-greeting-text" style={{ margin: 0 }}>Welcome to Admin Page</h1>
            <div className="admin-wave-wrapper">
                <Image
                    src="/assets/wave.svg"
                    alt="Waving hand"
                    width={50}
                    height={50}
                    className="admin-wave-icon"
                />
            </div>
        </div>
      </div>

      <div className="flagged-review-container">
        <h2 style={{ margin: 0 }}>Flagged Reviews:</h2>

        {/* map over reviews */}
        {reviews.map((r) => (
          <FlaggedReviewCard
            key={r.id}
            id={r.id}
            title={r.title}
            onRemove={handleRemove}
            onResetFlag={handleResetFlag}
          />
        ))}
      </div>
    </main>
  );
}