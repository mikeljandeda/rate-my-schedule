
/* A single comment */
export default function Comment({ comment }) {
  return (
    <article className="comment-card">
      <div className="comment-meta-row">

        {/* For the Avatar */}
        <div className="comment-avatar">
          <span style={{fontSize: '0.85rem', color: '#3c6fb6', fontWeight: 800}}>
              {comment.name ? comment.name[0] : "U"}
          </span>
        </div>

        {/* For the username and timestamp*/}
        <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <div className="comment-author">{comment.name || "Unknown"}</div>
            <div className="comment-time">{comment.timeAgo || comment.date}</div>
          </div>
        </div>

        {/* Ratings  */}
        <div className="comment-ratings" role="list">
          <div className="rating-pill">Overall Ratings: {comment.overall}/5</div>
          <div className="rating-pill">Difficulty Ratings: {comment.difficulty}/5</div>
          <div className="rating-pill">Workload: {comment.workload}/5</div>
        </div>

        {/* Comment body  */}
        <p className="comment-text">{comment.comment}</p>
      </div>
    </article>
    
  );
}
