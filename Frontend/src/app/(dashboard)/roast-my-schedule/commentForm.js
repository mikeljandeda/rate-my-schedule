
import { useState } from "react";

//Note: onAddComment is a function passed in by the parent commentList to handle newly added comment
export default function CommentForm( { onAddComment } ){

    const [name, setName] =useState("");
    const [overall, setOverall] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [workload, setWorkload] = useState("");
    const [comment, setComment] = useState("");

    //run when the user click the post button
    const handleSubmit = (e) => {

        e.preventDefault();  

        //Error handling
        if (comment.trim() === "") return;      //prevent empty comment
        if (overall.trim() === "") return;      //prevent emptry ratings      
        if (difficulty.trim() === "") return;
        if (workload.trim() === "") return;



        const newComment = {

            id: Date.now(), // simple unique id
            name: name || "Anonymous",
            avatar: "",
            overall: overall === "" ? null : Number(overall),
            difficulty: difficulty === "" ? null : Number(difficulty),
            workload: workload === "" ? null : Number(workload),
            comment: comment.trim(),
            date: new Date().toLocaleString(),
            timeAgo: "Just now",
        };

        onAddComment(newComment);   //Display the newly added comment

        //Reset all the input field after added the new comment
        setOverall("");
        setDifficulty("");
        setWorkload("");
        setComment("");
    };
    
    return(
    
        <form onSubmit={handleSubmit} style={{display: 'grid', gap: 8, marginBottom: 12}}>         {/* call the handleSubmit when the submit button is pressed, inline style - use grid for layout, gap - uniform space between each row, marginBottom - space seperate the comments*/}

            {/* Ratings Input */}
            <div style={{display: 'flex', gap: 8}}>
                <input
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{flex: 1, padding: 8, borderRadius: 8, border: 'none'}}
                />

                <input
                    type="number"
                    placeholder="Overall"
                    value={overall}
                    onChange={(e) => setOverall(e.target.value)}
                    style={{width: 86, padding: 8, borderRadius: 8, border: 'none'}}
                    min="0" max="5"
                />

                <input
                    type="number"
                    placeholder="Difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    style={{width: 120, padding: 8, borderRadius: 8, border: 'none'}}
                    min="0" max="5"
                />

                <input
                    type="number"
                    placeholder="Workload"
                    value={workload}
                    onChange={(e) => setWorkload(e.target.value)}
                    style={{width: 120, padding: 8, borderRadius: 8, border: 'none'}}
                    min="0" max="5"
                />
            </div>

            {/* Comment Body Input */}
            <textarea
                placeholder="Write your comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                style={{padding: 10, borderRadius: 8, height: 90, border: 'none'}}
            />


            {/* Submit Button */}
            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
                <button type="submit" style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#2e63a8',
                    color: '#fff',
                    fontWeight: 700,
                    cursor: 'pointer'
                }}> 
                    Post
                </button>
            </div>
        </form>
    );
}


// // CommentForm.jsx
// import { useState } from "react";

// export default function CommentForm({ onAddComment }) {
//   const [name, setName] = useState("");
//   const [overall, setOverall] = useState("");
//   const [difficulty, setDifficulty] = useState("");
//   const [workload, setWorkload] = useState("");
//   const [comment, setComment] = useState("");

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!comment.trim()) return;

//     const newComment = {
//       id: Date.now(),
//       name: name || "Anonymous",
//       avatar: "", // optional: provide URL
//       overall: overall || 5,
//       difficulty: difficulty || 3,
//       workload: workload || 3,
//       comment: comment.trim(),
//       date: new Date().toLocaleString(),
//       timeAgo: "Just now",
//     };

//     onAddComment(newComment);

//     setName("");
//     setOverall("");
//     setDifficulty("");
//     setWorkload("");
//     setComment("");
//   };

//   return (
//     <form onSubmit={handleSubmit} style={{display: 'grid', gap: 8, marginBottom: 12}}>
//       <div style={{display: 'flex', gap: 8}}>
//         <input
//           placeholder="Your name"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//           style={{flex: 1, padding: 8, borderRadius: 8, border: 'none'}}
//         />
//         <input
//           type="number"
//           placeholder="Overall"
//           value={overall}
//           onChange={(e) => setOverall(e.target.value)}
//           style={{width: 86, padding: 8, borderRadius: 8, border: 'none'}}
//           min="0" max="5"
//         />
//       </div>

//       <div style={{display: 'flex', gap: 8}}>
//         <input
//           type="number"
//           placeholder="Difficulty"
//           value={difficulty}
//           onChange={(e) => setDifficulty(e.target.value)}
//           style={{width: 120, padding: 8, borderRadius: 8, border: 'none'}}
//           min="0" max="5"
//         />
//         <input
//           type="number"
//           placeholder="Workload"
//           value={workload}
//           onChange={(e) => setWorkload(e.target.value)}
//           style={{width: 120, padding: 8, borderRadius: 8, border: 'none'}}
//           min="0" max="5"
//         />
//       </div>

//       <textarea
//         placeholder="Write your comment..."
//         value={comment}
//         onChange={(e) => setComment(e.target.value)}
//         style={{padding: 10, borderRadius: 8, height: 90, border: 'none'}}
//       />

//       <div style={{display: 'flex', justifyContent: 'flex-end'}}>
//         <button type="submit" style={{
//           padding: '8px 14px',
//           borderRadius: 8,
//           border: 'none',
//           background: '#2e63a8',
//           color: '#fff',
//           fontWeight: 700,
//           cursor: 'pointer'
//         }}>
//           Post
//         </button>
//       </div>
//     </form>
//   );
// }



