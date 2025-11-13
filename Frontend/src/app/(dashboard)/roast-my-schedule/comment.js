
/* A single comment */

export default function Comment({ comment }) {
  return (
    <div className="comment">
      <div className="comment-header">
        <h1>This is comment header!</h1>
      </div>
      <p className="comment-text">{comment.commentBody}</p>
    </div>
  );
}