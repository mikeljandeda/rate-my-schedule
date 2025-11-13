
import { useState } from "react";

export default function CommentForm( { onAddComment } ){

    const [overall, setOverall] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [workload, setWorkload] = useState("");
    const [comment, setComment] = useState("");

    const handleSubmit = (e) => {

        e.preventDefault();  

        if (comment.trim() === "") return;


        const newComment = {
            // id,
            // overallRating,
            // difficultyRating,
            // workloadRating,
            // commentBody,

            id: Date.now(), // simple unique id
            overall: overall === "" ? null : Number(overall),
            difficulty: difficulty === "" ? null : Number(difficulty),
            workload: workload === "" ? null : Number(workload),
            comment: comment.trim(),
            date: new Date().toLocaleString(),
        };
        onAddComment(newComment);
        setOverall("");
        setDifficulty("");
        setWorkload("");
        setComment("");
    };
    
    return(
        <form className="comment-form" onSubmit={handleSubmit}>
            <label>
                Overall Rating:
                <input type="number" min="0" max="5" placeholder="Overall (0-5)" value={overall} onChange={(e) => setOverall(e.target.value)}/>
            </label>

            <label>
                Difficulty Rating:
                <input type="number" min="0" max="5" placeholder="Difficulty (0-5)" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}/>
            </label>

            <label>
                Workload Rating:
                <input type="number" min="0" max="5" placeholder="Workload (0-5)" value={workload} onChange={(e) => setWorkload(e.target.value)}/>
            </label>

            <textarea
                placeholder="Rate This Schedule..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
            />

            <button type="submit">Submit Comment</button>


        </form>
    );
}


