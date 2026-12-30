import { useRef, useState } from "react";
import { MAX_CONTENT_LENGTH, TOPICS, sanitizeText } from "../utils/text";
import { processImageFile } from "../utils/image";

function CreatePostForm({
  onAddPost,
  onClose,
  defaultAuthor = "",
  attachedLocation = null,
  onClearLocation,
  onOpenMap,
  isSubmitting = false,
}) {
  const [author, setAuthor] = useState(defaultAuthor);
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [imageData, setImageData] = useState("");
  const [imageName, setImageName] = useState("");
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  function validateForm(cleanAuthor, cleanContent, hasImage) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên tác giả.";
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
    }

    if (!hasImage) {
      if (!cleanContent) {
        nextErrors.content = "Nội dung bài viết không được để trống.";
      } else if (cleanContent.length < 5) {
        nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
      }
    }

    if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  async function handleSelectFile(file) {
    if (!file) return;

    try {
      setIsProcessingImage(true);
      setErrors((prev) => ({ ...prev, image: "", content: "" }));
      const compressedDataUrl = await processImageFile(file);
      setImageData(compressedDataUrl);
      setImageName(file.name);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        image: err.message || "Không thể xử lý hình ảnh.",
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setIsProcessingImage(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    handleSelectFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    handleSelectFile(file);
  }

  function handleRemoveImage() {
    setImageData("");
    setImageName("");
    setErrors((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting || isProcessingImage) return;

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(
      cleanAuthor,
      cleanContent,
      Boolean(imageData)
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    // Bước 3: Truyền dữ liệu hợp lệ lên component cha (App) và chờ kết quả POST
    const isSuccess = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      image: imageData,
      location: attachedLocation,
    });

    // Bước 4: Chỉ đặt lại form khi gửi bài viết thành công
    if (isSuccess !== false) {
      setAuthor(defaultAuthor);
      setTopic("React");
      setContent("");
      setImageData("");
      setImageName("");
      setErrors({});
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  const remainingChars = MAX_CONTENT_LENGTH - content.length;
  const counterClass =
    remainingChars < 0
      ? "char-counter is-over"
      : remainingChars <= 30
        ? "char-counter is-near"
        : "char-counter";

  return (
    <section className="post-form-card">
      <div className="post-form-header">
        <div>
          <h2>Tạo bài viết mới</h2>
          <span className="post-form-subtitle">
            Gửi qua REST API &amp; tự động lưu vào trình duyệt
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            className="form-close-icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Đóng biểu mẫu tạo bài viết"
            title="Đóng"
          >
            ×
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="author">Tên tác giả</label>
            <input
              id="author"
              type="text"
              placeholder="Nhập họ tên của bạn..."
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errors.author)
                  setErrors((prev) => ({ ...prev, author: "" }));
              }}
            />
            {errors.author && (
              <small className="error-text">{errors.author}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="topic">Chủ đề</label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              {TOPICS.map((topicOption) => (
                <option key={topicOption} value={topicOption}>
                  {topicOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="content">
              Nội dung bài viết{imageData ? " (tùy chọn khi có ảnh)" : ""}
            </label>
            <span className={counterClass}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content)
                setErrors((prev) => ({ ...prev, content: "" }));
            }}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="post-image-input">Hình ảnh đính kèm (tùy chọn)</label>
          <input
            ref={fileInputRef}
            id="post-image-input"
            type="file"
            accept="image/*"
            className="sr-only-input"
            onChange={handleFileChange}
          />

          {!imageData ? (
            <div
              className={
                isDragging ? "image-dropzone is-dragging" : "image-dropzone"
              }
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="image-dropzone-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="18" x="3" y="3" rx="3" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-4.5-4.5a1.5 1.5 0 0 0-2.12 0L6 19" />
                </svg>
              </div>
              <div className="image-dropzone-text">
                <strong>
                  {isProcessingImage
                    ? "Đang xử lý hình ảnh..."
                    : "Thêm ảnh vào bài viết"}
                </strong>
                <span>Kéo thả ảnh vào đây hoặc nhấn chọn từ máy (JPG, PNG, WebP, GIF • tối đa 5MB)</span>
              </div>
              <button
                type="button"
                className="secondary-btn choose-image-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessingImage || isSubmitting}
              >
                Chọn ảnh
              </button>
            </div>
          ) : (
            <div className="image-preview-box">
              <img
                src={imageData}
                alt={imageName || "Ảnh xem trước bài viết"}
                className="image-preview-thumb"
              />
              <button
                type="button"
                className="image-remove-btn"
                onClick={handleRemoveImage}
                aria-label="Xóa hình ảnh đã chọn"
                title="Xóa ảnh"
              >
                ×
              </button>
              <div className="image-preview-bar">
                <span className="image-preview-name">
                  {imageName || "Hình ảnh đã chọn"}
                </span>
                <button
                  type="button"
                  className="image-change-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingImage || isSubmitting}
                >
                  Đổi ảnh khác
                </button>
              </div>
            </div>
          )}

          {errors.image && <small className="error-text">{errors.image}</small>}
        </div>

        <div className="form-location-row">
          {attachedLocation ? (
            <div className="attached-location-pill">
              <span>
                📍 Vị trí đính kèm:{" "}
                <strong>
                  {attachedLocation.placeName
                    ? attachedLocation.placeName
                    : `${attachedLocation.lat.toFixed(5)}, ${attachedLocation.lng.toFixed(5)}`}
                </strong>
              </span>
              {onClearLocation && (
                <button
                  type="button"
                  className="attached-location-remove"
                  onClick={onClearLocation}
                  aria-label="Gỡ vị trí đính kèm"
                  title="Gỡ vị trí"
                >
                  ×
                </button>
              )}
            </div>
          ) : (
            onOpenMap && (
              <button
                type="button"
                className="location-picker-trigger"
                onClick={onOpenMap}
                disabled={isSubmitting}
              >
                📍 Gắn vị trí từ bản đồ Mapbox
              </button>
            )
          )}
        </div>

        <div className="form-actions">
          {onClose && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Đóng
            </button>
          )}
          <button
            type="submit"
            className="primary-btn submit-btn"
            disabled={isSubmitting || isProcessingImage}
          >
            {isSubmitting ? "Đang gửi..." : "Đăng bài"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
