import { useState } from "react";
import Comment from "./comment";
import CommentForm from "./commentForm";

export default function CommentList() {
  const [comments, setComments] = useState([
    {
      id: 1,
      name: "Bob",
      overall: 4.5,
      difficulty: 3,
      workload: 3,
      comment:
        "Impressively detailed and well thought out. You’ve clearly put effort into organizing your time, and it shows great balance between productivity and rest. Very solid schedule!",
      date: "10h ago",
      timeAgo: "10h ago",
    },
    {
      id: 2,
      name: "John",
      overall: 4,
      difficulty: 3,
      workload: 4,
      comment:
        "Overall, a strong and well-structured schedule. It’s clear you’ve planned with purpose, though I feel like there’s no room for breathing space. A few tweaks and it should be perfect!",
      date: "3h ago",
      timeAgo: "3h ago",
    },
  ]);

  const addComment = (newComment) => {
    setComments((prev) => [newComment, ...prev]); // newest comment on top
  };

  return (
    <section>
      <div className="comment-list-section">
        <h1>Roast My Schedule🔥</h1>

        {/* Calling component CommentForm to display input for adding in new comment */}
        <CommentForm onAddComment={addComment} />

        {/* <div className="comments-container">
            {comments.length === 0 ? (
            <p className="no-comments">No comments yet.</p>
            ) : (
            comments.map((c) => <Comment key={c.id} comment={c} />)
            )}
        </div> */}

        {/* Dynamically generate all the comments from the list */}
        <div className="comments-scroll-area">

          {comments.length === 0 ? (
            <p>No comment yet.</p>
          ) : (
            comments.map((c, idx) => (
            <div key={c.id}>
              <Comment comment={c} />
              {idx !== comments.length - 1 && <div className="comment-divider" />}
            </div>
          )))}

        </div>

      </div>
    </section>
    
  );
}

// export default function CommentList() {
//   const [comments, setComments] = useState([
//     {
//       id: 1,
//       name: "Bob",
//       avatar: "/assets/mock-bob.jpg", // optional placeholder
//       overall: 4.5,
//       difficulty: 3,
//       workload: 3,
//       comment:
//         "Impressively detailed and well thought out. You’ve clearly put effort into organizing your time, and it shows great balance between productivity and rest. Very solid schedule!",
//       date: "10h ago",
//       timeAgo: "10h ago",
//     },
//     {
//       id: 2,
//       name: "John",
//       avatar: "/assets/mock-john.jpg",
//       overall: 4,
//       difficulty: 3,
//       workload: 4,
//       comment:
//         "Overall, a strong and well-structured schedule. It’s clear you’ve planned with purpose, though I feel like there’s no room for breathing space. A few tweaks and it should be perfect!",
//       date: "3h ago",
//       timeAgo: "3h ago",
//     },
//   ]);

//   const addComment = (newComment) => {
//     setComments((prev) => [newComment, ...prev]);
//   };

//   return (
//     <section className="comment-list-section">
//       <h2>Roast My Schedule🔥</h2>

//       {/* Optional form; remove if you only want to display comments */}
//       <CommentForm onAddComment={addComment} />

//       <div>
//         {comments.map((c, idx) => (
//           <div key={c.id}>
//             <Comment comment={c} />
//             {idx !== comments.length - 1 && <div className="comment-divider" />}
//           </div>
//         ))}
//       </div>

//       <button className="comment-cta">Rate this Schedule...</button>
//     </section>
//   );
// }

