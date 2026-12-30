import { TOPICS } from "../utils/text";

function RightSidebar({
  searchQuery,
  onSearchChange,
  selectedTopic,
  onSelectTopic,
  posts,
  localPostCount,
  apiPostCount,
  totalReactions,
  totalComments,
  loading,
  reloading,
  onReloadPosts,
  showFeed,
  onToggleFeed,
  onJumpToPost,
}) {
  const topicCounts = TOPICS.map((topic) => ({
    topic,
    count: posts.filter((post) => post.topic === topic).length,
  }));

  const topPosts = [...posts]
    .sort((a, b) => {
      if (b.likes !== a.likes) return b.likes - a.likes;
      return (b.comments?.length || 0) - (a.comments?.length || 0);
    })
    .slice(0, 3);

  return (
    <aside className="right-sidebar" aria-label="Tiện ích bảng tin">
      {/* 1. Ô tìm kiếm toàn cục */}
      <div className="widget-card widget-search-card">
        <div className="header-search-wrap">
          <svg
            className="header-search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            className="header-search-input"
            placeholder="Tìm kiếm bài viết, tác giả..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Tìm kiếm bài viết"
          />
          {searchQuery && (
            <button
              type="button"
              className="header-search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* 2. Chủ đề nổi bật */}
      <section className="widget-card" aria-label="Chủ đề nổi bật">
        <div className="widget-header">
          <h3>Chủ đề nổi bật</h3>
          {selectedTopic !== "Tất cả" && (
            <button
              type="button"
              className="widget-link-btn"
              onClick={() => onSelectTopic("Tất cả")}
            >
              Tất cả
            </button>
          )}
        </div>

        <div className="widget-topics-list">
          <button
            type="button"
            className={
              selectedTopic === "Tất cả"
                ? "widget-topic-pill is-active"
                : "widget-topic-pill"
            }
            onClick={() => onSelectTopic("Tất cả")}
            aria-pressed={selectedTopic === "Tất cả"}
          >
            <span>Tất cả</span>
            <span className="widget-topic-count">{posts.length}</span>
          </button>

          {topicCounts.map(({ topic, count }) => (
            <button
              key={topic}
              type="button"
              className={
                selectedTopic === topic
                  ? "widget-topic-pill is-active"
                  : "widget-topic-pill"
              }
              onClick={() => onSelectTopic(topic)}
              aria-pressed={selectedTopic === topic}
            >
              <span>#{topic}</span>
              <span className="widget-topic-count">{count}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Thống kê nhanh & Đồng bộ API */}
      <section className="widget-card" aria-label="Thống kê và đồng bộ">
        <div className="widget-header">
          <h3>Thống kê &amp; Đồng bộ</h3>
          <span
            className="widget-saved-badge"
            title="Dữ liệu được tự động lưu vào localStorage"
          >
            ✓ Đã lưu
          </span>
        </div>

        <div className="widget-stats-grid">
          <div className="widget-stat-tile">
            <strong className="stat-num-blue">{posts.length}</strong>
            <span>Bài viết</span>
          </div>
          <div className="widget-stat-tile">
            <strong className="stat-num-rose">{totalReactions}</strong>
            <span>Cảm xúc</span>
          </div>
          <div className="widget-stat-tile">
            <strong className="stat-num-emerald">{totalComments}</strong>
            <span>Bình luận</span>
          </div>
        </div>

        <div className="widget-source-row">
          <span>
            Bài cục bộ: <strong>{localPostCount}</strong>
          </span>
          <span>•</span>
          <span>
            Bài API: <strong>{apiPostCount}</strong>
          </span>
        </div>

        <div className="widget-actions-row">
          <button
            type="button"
            className="secondary-btn widget-action-btn"
            onClick={onReloadPosts}
            disabled={loading || reloading}
          >
            <span
              className={reloading ? "btn-icon is-spinning" : "btn-icon"}
              aria-hidden="true"
            >
              ↻
            </span>
            <span>{reloading ? "Đang tải..." : "Tải lại API"}</span>
          </button>

          <button
            type="button"
            className="secondary-btn widget-action-btn"
            onClick={onToggleFeed}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>
      </section>

      {/* 4. Top 3 bài viết nổi bật */}
      {topPosts.length > 0 && (
        <section className="widget-card" aria-label="Top bài viết nổi bật">
          <div className="widget-header">
            <h3>🔥 Top bài nổi bật</h3>
            <span className="widget-sub-label">Theo cảm xúc</span>
          </div>

          <ol className="top-posts-list">
            {topPosts.map((post, index) => (
              <li key={post.id}>
                <button
                  type="button"
                  className="top-post-item"
                  onClick={() => onJumpToPost(post.id)}
                >
                  <div className="top-post-row">
                    <strong className="top-post-author">
                      {index + 1}. {post.author}
                    </strong>
                    <span className="top-post-likes">❤️ {post.likes}</span>
                  </div>
                  <p className="top-post-snippet">
                    {post.content
                      ? post.content
                      : post.image
                        ? "📷 Bài viết hình ảnh"
                        : "Bài viết không có nội dung chữ"}
                  </p>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </aside>
  );
}

export default RightSidebar;
