function getInitials(name) {
  const parts = (name || "LS").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Header({
  searchQuery,
  onSearchChange,
  likedOnly,
  onSelectFeedMode,
  totalPosts,
  likedCount,
  showForm,
  onToggleForm,
  loading,
  reloading,
  onReloadPosts,
  onJumpToMap,
  onOpenSettings,
  onBrandClick,
  displayName,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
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

        {/* Center: Global Search Bar */}
        <div className="header-search-wrap site-header-search">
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
            placeholder="Tìm kiếm bài viết, tác giả, chủ đề..."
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

        {/* Right: Quick Controls + User */}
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
            className="header-icon-btn"
            onClick={onToggleTheme}
            title={
              theme === "dark"
                ? "Chuyển sang chế độ Sáng"
                : "Chuyển sang chế độ Tối"
            }
            aria-label="Chuyển chế độ Sáng hoặc Tối"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          <button
            type="button"
            className="header-icon-btn"
            onClick={onOpenSettings}
            title="Cài đặt giao diện & cá nhân"
            aria-label="Mở cài đặt"
          >
            ⚙
          </button>

          <button
            type="button"
            className="primary-btn header-compose-btn"
            onClick={onToggleForm}
          >
            {showForm ? "Đóng" : "+ Đăng bài"}
          </button>

          <button
            type="button"
            className="header-profile-pill"
            onClick={onOpenSettings}
            title="Tài khoản & Cài đặt"
          >
            <span className="header-user-avatar">
              <span>{getInitials(displayName)}</span>
              <span className="online-dot" aria-hidden="true" />
            </span>
            <span className="header-profile-name">{displayName}</span>
          </button>
        </div>
      </div>

      {/* Thanh điều hướng gọn chỉ hiện trên mobile/tablet (< 960px) */}
      <nav className="mobile-header-nav" aria-label="Điều hướng nhanh">
        <button
          type="button"
          className={!likedOnly ? "social-nav-btn is-active" : "social-nav-btn"}
          onClick={() => onSelectFeedMode("all")}
        >
          <span>Bảng tin</span>
          <span className="social-nav-count">{totalPosts}</span>
        </button>

        <button
          type="button"
          className={likedOnly ? "social-nav-btn is-active" : "social-nav-btn"}
          onClick={() => onSelectFeedMode("liked")}
        >
          <span>Đã thích</span>
          {likedCount > 0 && (
            <span className="social-nav-count is-heart">{likedCount}</span>
          )}
        </button>

        <button
          type="button"
          className="social-nav-btn"
          onClick={onJumpToMap}
        >
          <span>📍 Bản đồ</span>
        </button>
      </nav>
    </header>
  );
}

export default Header;
