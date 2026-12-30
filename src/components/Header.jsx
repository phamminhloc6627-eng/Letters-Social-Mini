function Header({
  searchQuery,
  onSearchChange,
  likedOnly,
  onSelectFeedMode,
  totalPosts,
  likedCount,
  showMap,
  onToggleMap,
  showForm,
  onToggleForm,
  loading,
  reloading,
  onReloadPosts,
  onBrandClick,
}) {
  return (
    <header className="social-header">
      <div className="social-header-inner">
        {/* Left: Brand */}
        <button
          type="button"
          className="brand-btn"
          onClick={onBrandClick}
          title="Về trang chủ Letters Social"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7.5C4 6.12 5.12 5 6.5 5h11C18.88 5 20 6.12 20 7.5v9c0 1.38-1.12 2.5-2.5 2.5h-11C5.12 19 4 17.88 4 16.5v-9Z"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="m5.5 7 6.5 5 6.5-5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <strong>Letters</strong>
            <span>Social</span>
          </span>
        </button>

        {/* Center: Global Search */}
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
            placeholder="Tìm kiếm"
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

        {/* Center-Right: Social Nav */}
        <nav className="social-nav" aria-label="Điều hướng bảng tin">
          <button
            type="button"
            className={!likedOnly ? "social-nav-btn is-active" : "social-nav-btn"}
            onClick={() => onSelectFeedMode("all")}
            aria-current={!likedOnly ? "page" : undefined}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V20h14V9.5" />
            </svg>
            <span>Bảng tin</span>
            <span className="social-nav-count">{totalPosts}</span>
          </button>

          <button
            type="button"
            className={likedOnly ? "social-nav-btn is-active" : "social-nav-btn"}
            onClick={() => onSelectFeedMode("liked")}
            aria-current={likedOnly ? "page" : undefined}
          >
            <svg
              viewBox="0 0 24 24"
              fill={likedOnly ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            <span>Đã thích</span>
            {likedCount > 0 && (
              <span className="social-nav-count is-heart">{likedCount}</span>
            )}
          </button>

          <button
            type="button"
            className={showMap ? "social-nav-btn is-active" : "social-nav-btn"}
            onClick={onToggleMap}
            aria-pressed={showMap}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>Bản đồ</span>
          </button>
        </nav>

        {/* Right: Actions & User Avatar */}
        <div className="header-actions">
          <button
            type="button"
            className="header-icon-btn"
            onClick={onReloadPosts}
            disabled={loading || reloading}
            title="Tải lại bài viết từ REST API"
            aria-label="Tải lại bài viết từ REST API"
          >
            <span
              className={reloading ? "btn-icon is-spinning" : "btn-icon"}
              aria-hidden="true"
            >
              ↻
            </span>
          </button>

          <button
            type="button"
            className="primary-btn header-compose-btn"
            onClick={onToggleForm}
          >
            {showForm ? "Đóng" : "+ Đăng bài"}
          </button>

          <div
            className="header-user-avatar"
            title="Đang trực tuyến • Tự động lưu cục bộ"
          >
            <span>LS</span>
            <span className="online-dot" aria-hidden="true" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
