// PostForm.jsx
"use client";
import { useState } from "react";

export default function PostForm({ onAddPost, onClose = () => {} }) { //onAddPost a function that add the newly created Post to the top, onClose a function to close the form
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [schedule, setSchedule] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    // simple validation (require title and caption)
    if (title.trim() === "") return;
    if (caption.trim() === "") return;

    const newPost = {
      id: Date.now(),
      name: name.trim() || "Anonymous",     //defaults as Anonymous if field is empty
      title: title.trim(),
      caption: caption.trim(),
      schedule: schedule.trim(),
      date: new Date().toLocaleString(),    //generates the current date/time as a readable string
    };

    onAddPost(newPost); //Add the Post to the top of the feed

    // reset fields
    setName("");
    setTitle("");
    setCaption("");
    setSchedule("");

    // close the form (parent may hide modal)
    onClose();
  };

  return (
    <div className="modal-overlay" role="dialog">           {/* White Transparent Background */}
      <div className="modal-card">
        <div className="modal-header">
            {/*Title of the Post*/}
          <h3 style={{margin: 0}}>Create new post</h3>
            {/*The x button for closing the Post form */}
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
            {/*The Post Form*/}
        <form onSubmit={handleSubmit} className="form-grid">
            {/*Top Row of the form which has name and title input*/}
          <div className="form-row">
            {/*Name input*/}
            <input
              className="form-input flex-1"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {/*Title input*/}
            <input
              className="form-input width-360"
              placeholder="Post Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
            {/*Caption area*/}
          <textarea
            className="form-textarea"
            placeholder="Write caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
            {/*Schedule area*/}
          <textarea
            className="form-textarea schedule"
            placeholder="Add schedule (optional). Paste a schedule or type details."
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
          />

            {/* The Cancel Button and Add Post button*/}
          <div className="form-actions">
            <button type="button" className="button-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="button-primary">Add Post</button>
          </div>
        </form>
      </div>
    </div>
  );
}
