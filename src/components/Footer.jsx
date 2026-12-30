import { useRef, useState } from "react";
import MapView from "./MapView";

function Footer({
  showMap,
  onToggleMap,
  selectedLocation,
  onLocationChange,
  mapFocusLocation,
  onUseLocationForPost,
  onNavigateFeed,
  onNavigateLiked,
  onOpenCompose,
}) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-grid">
          {/* Cột 1: Thương hiệu + Giới thiệu + Góp ý nhanh (useRef) */}
          <div className="footer-col footer-brand-col">
            <div className="footer-brand">
              <span className="brand-mark footer-brand-mark" aria-hidden="true">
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
            </div>

            <p className="footer-desc">
              Mạng xã hội thu nhỏ giúp kết nối, chia sẻ bài viết, hình ảnh,
              bình luận và đánh dấu vị trí cộng đồng mỗi ngày.
            </p>

            <ul className="footer-contact-list">
              <li>📍 TP. Hồ Chí Minh, Việt Nam</li>
              <li>✉️ phamminhloc6627@gmail.com</li>
              <li>Github: https://github.com/phamminhloc6627-eng</li>
            </ul>

            <div className="footer-feedback-block">
              <span className="footer-section-label">Góp ý nhanh</span>
              <form onSubmit={handleFeedbackSubmit} className="footer-form">
                <input
                  ref={feedbackRef}
                  type="text"
                  className="footer-input"
                  placeholder="Nhập góp ý của bạn..."
                  aria-label="Góp ý nhanh"
                />
                <button type="submit" className="primary-btn footer-submit-btn">
                  Gửi
                </button>
              </form>
              {notice && <p className="footer-notice">{notice}</p>}
            </div>
          </div>

          {/* Cột 2: Liên kết nhanh */}
          <div className="footer-col footer-links-col">
            <h3 className="footer-col-title">Khám phá</h3>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={onNavigateFeed}
                >
                  Bảng tin mới nhất
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={onNavigateLiked}
                >
                  Bài viết đã thích
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={onOpenCompose}
                >
                  Tạo bài viết mới
                </button>
              </li>
            </ul>
          </div>

          {/* Cột 3 (Góc phải): Bản đồ Mapbox tương tác */}
          <div id="footer-map" className="footer-col footer-map-col">
            <div className="footer-map-header">
              <div>
                <h3 className="footer-col-title">Bản đồ cộng đồng</h3>
                <p className="footer-map-sub">
                  Nhấn hoặc tìm kiếm để chọn vị trí đính kèm bài đăng
                </p>
              </div>
              <button
                type="button"
                className="footer-map-toggle-btn"
                onClick={onToggleMap}
              >
                {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
              </button>
            </div>

            {showMap ? (
              <div className="footer-map-box">
                <MapView
                  onLocationChange={onLocationChange}
                  focusLocation={mapFocusLocation}
                />

                <div className="footer-map-meta">
                  {selectedLocation ? (
                    <>
                      <div className="map-coords-info">
                        <span className="map-coords-badge">
                          📍 {selectedLocation.lat.toFixed(5)},{" "}
                          {selectedLocation.lng.toFixed(5)}
                        </span>
                        {selectedLocation.placeName && (
                          <small className="map-place-name">
                            {selectedLocation.placeName}
                          </small>
                        )}
                      </div>
                      <button
                        type="button"
                        className="primary-btn footer-map-attach-btn"
                        onClick={onUseLocationForPost}
                      >
                        Sử dụng vị trí này cho bài đăng
                      </button>
                    </>
                  ) : (
                    <p className="map-hint-text">
                      Nhấn vào bản đồ để chọn vị trí.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="footer-map-collapsed">
                <p>Bản đồ đang tạm ẩn.</p>                
              </div>
            )}
          </div>
        </div>

        <div className="footer-bottom-bar">
          <p className="footer-copy">© 2026 Letters Social Mini. All rights reserved.</p>
          <span className="footer-tech">
           
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
