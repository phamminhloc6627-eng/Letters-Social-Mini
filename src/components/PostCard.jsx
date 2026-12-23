import { useState } from "react";

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;

  console.log("Render PostCard:", post.id);

  return (
    <article className="post-card">
      <div className="post-meta">
        <div>
          <strong>{post.author}</strong>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
        <span>{post.time}</span>
      </div>
      <p>
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + "..."}
      </p>
      {isLongPost && (
        <button type="button" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <button type="button" onClick={() => onLike(post.id)}>
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>
      </div>
    </article>
  );
}

export default PostCard;
