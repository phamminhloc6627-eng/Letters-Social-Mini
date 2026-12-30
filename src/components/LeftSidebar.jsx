function getInitials(name) {
  const parts = (name || "LS").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function LeftSidebar({
  likedOnly,
  onSelectFeedMode,
  totalPosts,
  likedCount,
  showForm,
  onToggleForm,
  onJumpToMap,
  onOpenSettings,
  onBrandClick,
  displayName,
  theme,
  onToggleTheme,
}) {
  return (
    <aside className="left-sidebar" aria-label="Thanh điều hướng chính">
      <div className="left-sidebar-card">
        <div className="left-sidebar-top">
          <button
            type="button"
            className="brand-btn sidebar-brand-btn"
            onClick={onBrandClick}
            title="Về đầu bảng tin Letters Social"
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
            <span className="sidebar-brand-stack">
              <span className="brand-text">
                <strong>Letters</strong>
                <span>Social</span>
              </span>
              <small className="sidebar-brand-sub">Cộng đồng UDW</small>
            </span>
          </button>

          <nav className="sidebar-nav" aria-label="Điều hướng mạng xã hội">
            <button
              type="button"
              className={
                !likedOnly ? "sidebar-nav-item is-active" : "sidebar-nav-item"
              }
              onClick={() => onSelectFeedMode("all")}
              aria-current={!likedOnly ? "page" : undefined}
            >
              <span className="sidebar-nav-left">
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
              </span>
              <span className="sidebar-nav-badge">{totalPosts}</span>
            </button>

            <button
              type="button"
              className={
                likedOnly ? "sidebar-nav-item is-active" : "sidebar-nav-item"
              }
              onClick={() => onSelectFeedMode("liked")}
              aria-current={likedOnly ? "page" : undefined}
            >
              <span className="sidebar-nav-left">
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
              </span>
              {likedCount > 0 && (
                <span className="sidebar-nav-badge is-heart">{likedCount}</span>
              )}
            </button>

            <button
              type="button"
              className="sidebar-nav-item"
              onClick={onJumpToMap}
            >
              <span className="sidebar-nav-left">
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
                <span>Bản đồ cộng đồng</span>
              </span>
            </button>

            <button
              type="button"
              className="sidebar-nav-item"
              onClick={onOpenSettings}
            >
              <span className="sidebar-nav-left">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                </svg>
                <span>Cài đặt</span>
              </span>
            </button>
          </nav>

          <button
            type="button"
            className="primary-btn sidebar-compose-btn"
            onClick={onToggleForm}
          >
            {showForm ? "Đóng biểu mẫu" : "+ Đăng bài mới"}
          </button>
        </div>

        <div className="sidebar-footer-area">
          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={onToggleTheme}
            title="Chuyển nhanh chế độ Sáng / Tối"
          >
            <span>{theme === "dark" ? "☀️ Chế độ Sáng" : "🌙 Chế độ Tối"}</span>
          </button>

          <button
            type="button"
            className="sidebar-user-chip"
            onClick={onOpenSettings}
            title="Nhấn để đổi tên hiển thị trong Cài đặt"
          >
            <div className="header-user-avatar">
              <span>{getInitials(displayName)}</span>
              <span className="online-dot" aria-hidden="true" />
            </div>
            <div className="sidebar-user-meta">
              <strong>{displayName}</strong>
              <small>Đang trực tuyến</small>
            </div>
          </button>
        </div>
      </div>
    </aside>
  );
}

export default LeftSidebar;
