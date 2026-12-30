import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  hasActiveFilter,
  defaultAuthor,
  highlightedPostId,
  onLike,
  onEdit,
  onDelete,
  onAddComment,
  onDeleteComment,
  onViewLocation,
}) {
  console.log("Render NewsFeed");

  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <div className="empty-feed">
        <div className="empty-feed-icon" aria-hidden="true">
          
        </div>
        <p>
          {hasActiveFilter
            ? "Không tìm thấy bài viết nào phù hợp với từ khóa hoặc bộ lọc hiện tại."
            : "Chưa có bài viết nào. Hãy đăng bài đầu tiên!"}
        </p>
      </div>
    );
  }

  return (
    <section className="feed">
      <div className="feed-header">
        <h2>Bảng tin</h2>
        <span className="feed-count-badge">{posts.length} bài viết</span>
      </div>
      <div className="feed-list">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            defaultAuthor={defaultAuthor}
            isHighlighted={highlightedPostId === post.id}
            onLike={onLike}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddComment={onAddComment}
            onDeleteComment={onDeleteComment}
            onViewLocation={onViewLocation}
          />
        ))}
      </div>
    </section>
  );
}

export default NewsFeed;
