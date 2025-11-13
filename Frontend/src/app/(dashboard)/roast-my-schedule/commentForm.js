
import { useState } from "react";

export default function CommentForm( { onAddComment } ){

    const [overall, setOverall] = useState('');
    const [difficulty, setDifficulty] = useState('');
    const [workload, setworkload] = useState('');
    const [comment, setComment] = useState();

    const handleSubmit = (e) => {

        e.preventDefault();  

        const newComment = {
            id: username,
            overallRating,
            difficultyRating,
            workloadRating,
            commentBody,
        };
        onAddComment(newComment);
        setOverall('');
        setDifficulty('');
        setworkload('');
        setComment('');
    };
    
    return(
        <form className="comment-form" onSubmit={handleSubmit}>
            <input type="number" placeholder="0" value={overallRating} onChange={(e) => setOverall(e.target.value)}/>

            <input type="number" placeholder="0" value={difficultyRating} onChange={(e) => setDifficulty(e.target.value)}/>

            <input type="number" placeholder="0" value={workloadRating} onChange={(e) => setworkload(e.target.value)}/>

            <textarea
                placeholder="Write your comment..."
                value={commentBody}
                onChange={(e) => setComment(e.target.value)}
            />

            <button type="submit">Submit Comment</button>


        </form>
    );
}

