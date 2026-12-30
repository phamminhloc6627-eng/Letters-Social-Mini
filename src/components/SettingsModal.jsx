import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { processImageFile } from "../utils/image";
import { sanitizeText } from "../utils/text";

const BANNER_PRESETS = [
  { id: "indigo", label: "Xanh Indigo", previewClass: "swatch-indigo" },
  { id: "emerald", label: "Xanh Ngọc", previewClass: "swatch-emerald" },
  { id: "sunset", label: "Hoàng hôn", previewClass: "swatch-sunset" },
];

function getInitials(name) {
  const parts = (name || "LS").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SettingsModal({
  isOpen,
  settings,
  onUpdateSettings,
  onResetSampleData,
  onClose,
}) {
  const [nameInput, setNameInput] = useState(settings.displayName);
  const [nameSaved, setNameSaved] = useState(false);
  const [bannerError, setBannerError] = useState("");
  const [processingBanner, setProcessingBanner] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const bannerFileRef = useRef(null);

  if (!isOpen) return null;

  function handleSaveDisplayName(e) {
    e.preventDefault();
    const clean = sanitizeText(nameInput);
    if (!clean || clean.length < 2) return;
    onUpdateSettings({ displayName: clean });
    setNameInput(clean);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 1800);
  }

  async function handleBannerFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setProcessingBanner(true);
      setBannerError("");
      const compressed = await processImageFile(file);
      onUpdateSettings({
        bannerTheme: "custom",
        customBannerImage: compressed,
      });
    } catch (err) {
      setBannerError(err.message || "Không thể xử lý ảnh banner.");
    } finally {
      setProcessingBanner(false);
      if (bannerFileRef.current) {
        bannerFileRef.current.value = "";
      }
    }
  }

  function handleConfirmReset() {
    onResetSampleData();
    setConfirmReset(false);
    onClose();
  }

  return createPortal(
    <div
      className="settings-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt Letters Social"
      onClick={onClose}
    >
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <div>
            <h2>Cài đặt giao diện &amp; cá nhân</h2>
            <p>Các tùy chọn được tự động lưu vào trình duyệt của bạn.</p>
          </div>
          <button
            type="button"
            className="form-close-icon-btn"
            onClick={onClose}
            aria-label="Đóng cài đặt"
          >
            ×
          </button>
        </div>

        <div className="settings-modal-body">
          {/* 1. Theme Sáng / Tối */}
          <div className="settings-block">
            <span className="settings-label">Chế độ giao diện</span>
            <div className="theme-toggle-group">
              <button
                type="button"
                className={
                  settings.theme === "light"
                    ? "theme-choice-btn is-active"
                    : "theme-choice-btn"
                }
                onClick={() => onUpdateSettings({ theme: "light" })}
                aria-pressed={settings.theme === "light"}
              >
                ☀️ Chế độ Sáng
              </button>
              <button
                type="button"
                className={
                  settings.theme === "dark"
                    ? "theme-choice-btn is-active"
                    : "theme-choice-btn"
                }
                onClick={() => onUpdateSettings({ theme: "dark" })}
                aria-pressed={settings.theme === "dark"}
              >
                🌙 Chế độ Tối (Dark Mode)
              </button>
            </div>
          </div>

          {/* 2. Tên hiển thị mặc định */}
          <div className="settings-block">
            <label htmlFor="settings-display-name" className="settings-label">
              Tên hiển thị mặc định
            </label>
            <p className="settings-hint">
              Hiển thị ở góc dưới Sidebar và tự điền sẵn khi bạn đăng bài hoặc
              bình luận.
            </p>
            <form
              onSubmit={handleSaveDisplayName}
              className="settings-name-form"
            >
              <span className="settings-avatar-preview" aria-hidden="true">
                {getInitials(nameInput)}
              </span>
              <input
                id="settings-display-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setNameSaved(false);
                }}
                placeholder="Nhập tên của bạn..."
              />
              <button
                type="submit"
                className="primary-btn settings-save-btn"
                disabled={sanitizeText(nameInput).length < 2}
              >
                {nameSaved ? "✓ Đã lưu" : "Lưu tên"}
              </button>
            </form>
          </div>

          {/* 3. Đổi màu / ảnh Banner cộng đồng */}
          <div className="settings-block">
            <span className="settings-label">Banner cộng đồng</span>
            <div className="banner-preset-row">
              {BANNER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={
                    settings.bannerTheme === preset.id
                      ? "banner-preset-btn is-active"
                      : "banner-preset-btn"
                  }
                  onClick={() => onUpdateSettings({ bannerTheme: preset.id })}
                >
                  <span
                    className={`banner-swatch ${preset.previewClass}`}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            <div className="banner-upload-row">
              <input
                ref={bannerFileRef}
                type="file"
                accept="image/*"
                className="sr-only-input"
                onChange={handleBannerFileChange}
              />
              <button
                type="button"
                className="secondary-btn"
                onClick={() => bannerFileRef.current?.click()}
                disabled={processingBanner}
              >
                {processingBanner
                  ? "Đang xử lý ảnh..."
                  : "📷 Tải ảnh banner từ máy"}
              </button>
              {settings.customBannerImage && (
                <button
                  type="button"
                  className="post-icon-btn is-danger"
                  onClick={() =>
                    onUpdateSettings({
                      bannerTheme: "indigo",
                      customBannerImage: "",
                    })
                  }
                >
                  Gỡ ảnh riêng
                </button>
              )}
            </div>
            {bannerError && <small className="error-text">{bannerError}</small>}
          </div>

          {/* 4. Khôi phục dữ liệu mẫu */}
          <div className="settings-block settings-danger-zone">
            <span className="settings-label">Dữ liệu lưu cục bộ</span>
            <p className="settings-hint">
              Xóa các bài đăng, chỉnh sửa và bình luận đã lưu trong{" "}
              <code>localStorage</code> để quay về danh sách bài viết mẫu ban
              đầu.
            </p>
            {confirmReset ? (
              <div className="settings-reset-confirm">
                <span>Bạn chắc chắn muốn khôi phục?</span>
                <button
                  type="button"
                  className="post-icon-btn is-danger-solid"
                  onClick={handleConfirmReset}
                >
                  Xác nhận khôi phục
                </button>
                <button
                  type="button"
                  className="post-icon-btn"
                  onClick={() => setConfirmReset(false)}
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="post-icon-btn is-danger"
                onClick={() => setConfirmReset(true)}
              >
                ↺ Khôi phục dữ liệu mẫu
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default SettingsModal;
