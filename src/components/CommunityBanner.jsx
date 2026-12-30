function CommunityBanner({
  bannerTheme,
  customBannerImage,
  totalPosts,
  totalReactions,
  onOpenSettings,
}) {
  const hasCustomImage =
    bannerTheme === "custom" && Boolean(customBannerImage);

  const bannerClass = hasCustomImage
    ? "community-banner is-custom"
    : `community-banner theme-${bannerTheme || "indigo"}`;

  const bannerStyle = hasCustomImage
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.72) 0%, rgba(30, 58, 138, 0.48) 100%), url(${customBannerImage})`,
      }
    : undefined;

  return (
    <section
      className={bannerClass}
      style={bannerStyle}
      aria-label="Banner cộng đồng Letters Social Mini"
    >
      <div className="community-banner-top">
        <span className="banner-live-pill">
          <span className="banner-live-dot" aria-hidden="true" />
          Cộng đồng Ứng dụng Web
        </span>

        <button
          type="button"
          className="banner-edit-btn"
          onClick={onOpenSettings}
          title="Đổi ảnh bìa hoặc giao diện trong Cài đặt"
        >
          🎨 Đổi banner
        </button>
      </div>

      <h1 className="community-banner-title">Letters Social Mini</h1>
      <p className="community-banner-desc">
        Không gian chia sẻ bài viết, hình ảnh, cảm xúc và bản đồ kết nối cộng
        đồng mỗi ngày.
      </p>

      <div className="community-banner-stats">
        <span className="banner-stat-chip">📝 {totalPosts} bài viết</span>
        <span className="banner-stat-chip">❤️ {totalReactions} cảm xúc</span>
        <span className="banner-stat-chip">🌐 REST API + Mapbox</span>
      </div>
    </section>
  );
}

export default CommunityBanner;
