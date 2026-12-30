function Header({
  likedOnly,
  onSelectFeedMode,
  totalPosts,
  likedCount,
  showForm,
  onToggleForm,
  onJumpToMap,
  onOpenSettings,
  onBrandClick,
}) {
  return (
    <header className="mobile-header">
      <div className="mobile-header-top">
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

        <div className="header-actions">
          <button
            type="button"
            className="header-icon-btn"
            onClick={onOpenSettings}
            title="Cài đặt"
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
        </div>
      </div>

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
