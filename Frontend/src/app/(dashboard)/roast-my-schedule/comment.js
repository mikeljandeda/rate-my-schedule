
/* A single comment */

export default function Comment({ comment }) {
  return (
    <div className="comment" aria-label={`comment-${comment.id}`}>
      <div className="comment-header">
        <h1>This is comment header!</h1>
        <strong>Rating: {comment.overall} • Difficulty: {comment.difficulty} • Workload: {comment.workload}</strong>
      </div>
      <p className="comment-text">{comment.comment}</p>
    </div>
  );
}