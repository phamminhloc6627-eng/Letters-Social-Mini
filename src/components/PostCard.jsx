import { useState } from "react";

const AVATAR_TONES = [
  "tone-blue",
  "tone-indigo",
  "tone-emerald",
  "tone-amber",
  "tone-rose",
  "tone-violet",
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarTone(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function getTopicClass(topic) {
  switch (topic) {
    case "React":
      return "topic-react";
    case "JavaScript":
      return "topic-js";
    case "UI/UX":
      return "topic-uiux";
    case "Chia sẻ học tập":
      return "topic-study";
    case "Công nghệ":
      return "topic-tech";
    default:
      return "topic-default";
  }
}

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;
  const isApiPost = String(post.id).startsWith("api-");

  return (
    <article className={isApiPost ? "post-card is-api-post" : "post-card"}>
      <div className="post-meta">
        <div className="post-author-group">
          <div
            className={`author-avatar ${getAvatarTone(post.author)}`}
            aria-hidden="true"
          >
            {getInitials(post.author)}
          </div>
          <div className="author-info">
            <div className="author-row">
              <strong>{post.author}</strong>
              {post.topic && (
                <span className={`topic-badge ${getTopicClass(post.topic)}`}>
                  {post.topic}
                </span>
              )}
              {isApiPost && <span className="source-badge">REST API</span>}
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
