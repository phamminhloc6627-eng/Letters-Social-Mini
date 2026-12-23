import { useState } from "react";

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;

  console.log("Render PostCard:", post.id);

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author-group">
          <div className="author-avatar" aria-hidden="true">
            {getInitials(post.author)}
          </div>
          <div className="author-info">
            <div className="author-row">
              <strong>{post.author}</strong>
              {post.topic && <span className="topic-badge">{post.topic}</span>}
            </div>
            <span className="post-time">{post.time}</span>
          </div>
        </div>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + "..."}
      </p>

      {isLongPost && (
        <button
          type="button"
          className="expand-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <div className="post-actions">
        <span className="likes-count">{post.likes} lượt thích</span>
        <button
          type="button"
          className={post.liked ? "like-btn is-liked" : "like-btn"}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>
      </div>
    </article>
  );
}

export default PostCard;
