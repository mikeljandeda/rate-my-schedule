
// import { useState } from "react";


// export default function PostForm({ onAddPost }){


//     const [name, setName] = useState("");
//     const [title, setTitle] = useState("");
//     const [caption, setCaption] = useState("");
//     const [schedule, setSchedule] = useState("");

//     const handleSubmit = (e) =>{
//         e.preventDefault();

//         if(title.trim() === "") return;
//         if(caption.trim() === "") return;
//         if(schedule.trim() === "") return;

//         const newPost = {
//             name: name,
//             title: title,
//             caption: caption,
//             schedule: schedule,
//         };

//         onAddPost(newPost);
//         setName("");
//         setTitle("");
//         setCaption("");
//         setSchedule("");
        
//     }

//     return(
//         <form onSubmit={handleSubmit} style={{display: 'grid', gap: 8, marginBottom: 12}}>         {/* call the handleSubmit when the submit button is pressed, inline style - use grid for layout, gap - uniform space between each row, marginBottom - space seperate the comments*/}

//             {/* Ratings Input */}
//             <div style={{display: 'flex', gap: 8}}>
//                 <input
//                     placeholder="Your name"
//                     value={name}
//                     onChange={(e) => setName(e.target.value)}
//                     style={{flex: 1, padding: 8, borderRadius: 8, border: 'none'}}
//                 />

//                 <input
//                     placeholder="Post Title"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                     style={{width: 300, padding: 8, borderRadius: 8, border: 'none'}}
//                 />

//                 <input
//                     placeholder="Add Your Schedule"
//                     value={schedule}
//                     onChange={(e) => setSchedule(e.target.value)}
//                     style={{width: 300, padding: 8, borderRadius: 8, border: 'none'}}
//                 />
//             </div>

//             {/* Comment Body Input */}
//             <textarea
//                 placeholder="Write caption..."
//                 value={caption}
//                 onChange={(e) => setCaption(e.target.value)}
//                 style={{padding: 10, borderRadius: 8, height: 90, border: 'none'}}
//             />


//             {/* Submit Button */}
//             <div style={{display: 'flex', justifyContent: 'flex-end'}}>
//                 <button type="submit" style={{
//                     padding: '8px 14px',
//                     borderRadius: 8,
//                     border: 'none',
//                     background: '#2e63a8',
//                     color: '#fff',
//                     fontWeight: 700,
//                     cursor: 'pointer'
//                 }}> 
//                     Add Post
//                 </button>
//             </div>
//         </form>
//     );
// }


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
