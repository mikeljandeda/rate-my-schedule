"use client";
import Image from "next/image";
import { useState } from "react";
import "./admin.css";
import AdminNavbar from "./AdminNavbar";
import { removeComment, resetFlag } from "./actions";


//Sub Component for dealing with the flag for each Card Reviews
function FlaggedReviewCard({ comment, id, onRemove, onResetFlag, processing }) {
  const [optionsOpen, setOptionsOpen] = useState(false);

  //toggle Popover between open and close
  const toggleOptions = (e) => {
    e.stopPropagation();
    setOptionsOpen((s) => !s);
  };

  return (
    <div className="flagged-review-card" role="group" aria-labelledby={`card-${id}`}>
      <h3 id={`card-${id}`} style={{ margin: 0 }}>{comment}</h3>

      {/* trash icon button - toggles popover */}
      <button
        className="remove-review-btn"
        onClick={toggleOptions}
        aria-haspopup="true"
        aria-expanded={optionsOpen}
        data-open={optionsOpen ? "true" : "false"} /* used by CSS filter */
        comment={optionsOpen ? "Close options" : "Options"}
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
            disabled={processing}
          >
            {processing ? "Processing..." : "Remove Comment"}

          </button>

            {/* Call the function Reset Flag when the button is clicked */}
          <button
            className="card-option-btn"
            role="menuitem"
            onClick={() => { onResetFlag && onResetFlag(id); setOptionsOpen(false); }}
            disabled={processing}
          >
            {processing ? "Processing..." : "Reset Flag"}
          </button>
        </div>
      )}
    </div>
  );
}

//flaggedComments- I need: id, comment text, username?

export default function AdminPageClient({flaggedComments}) {
  // flaggedComments expected to be an array of objects (db rows) with reviews_id, comments, etc.
  const [reviews, setReviews] = useState(flaggedComments || []);

  // processing map: { [id]: true } to indicate which item is currently being processed
  const [processingMap, setProcessingMap] = useState({});

  const setProcessing = (id, val) => {
    setProcessingMap((prev) => ({ ...prev, [id]: val }));
  };

  //Function to handleRemove this will be called when the card option is clicked
  // Remove comment handler — optimistic remove then call server action, revert on failure
  const handleRemove = async (id) => {
    // Keep a snapshot for revert
    const prev = reviews;
    const removed = prev.find((r) => r.reviews_id === id);
    // Optimistic update
    setReviews((prevArr) => prevArr.filter((r) => r.reviews_id !== id));
    setProcessing(id, true);

    try {
      await removeComment(id); // server action
      console.log("Removed review", id);
      // success: nothing else to do
    } catch (err) {
      console.error("Failed to remove comment:", err);
      // revert optimistic update
      setReviews(prev);
      // show feedback
      alert("Failed to remove review. Please try again.");
    } finally {
      setProcessing(id, false);
    }
  };

  //Function to handleReset flag this will be called when the option Reset flag is clicked
  // Reset flag handler — optimistic: remove from flagged list (you may prefer to keep and just mark)
  const handleResetFlag = async (id) => {
    const prev = reviews;
    // optimistic — remove flagged review from list (assuming reset flag unflags it)
    setReviews((prevArr) => prevArr.filter((r) => r.reviews_id !== id));
    setProcessing(id, true);

    try {
      await resetFlag(id); // server action
      console.log("Reset flag for", id);
    } catch (err) {
      console.error("Failed to reset flag:", err);
      setReviews(prev); // revert
      alert("Failed to reset flag. Please try again.");
    } finally {
      setProcessing(id, false);
    }
  };

  return (
    <main>
      <AdminNavbar/>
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

        {/* Display No Flagged Comment message when there is no flag comment */}
        {reviews.length === 0 && <p>No flagged comment.</p>}


        {/* map over reviews */}
        {reviews.map((r) => (
          <FlaggedReviewCard
            key={r.reviews_id}
            id={r.reviews_id}
            comment={r.comments}
            onRemove={handleRemove}
            onResetFlag={handleResetFlag}
            processing={!!processingMap[r.reviews_id]}
          />
        ))}
      </div>
    </main>
  );
}