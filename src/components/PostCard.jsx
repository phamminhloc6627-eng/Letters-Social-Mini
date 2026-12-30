import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MAX_COMMENT_LENGTH,
  MAX_CONTENT_LENGTH,
  TOPICS,
  sanitizeText,
} from "../utils/text";
import { loadSavedCommentAuthor, saveCommentAuthor } from "../utils/storage";
import { processImageFile } from "../utils/image";
import { REACTIONS, REACTION_MAP, getTopReactions } from "../utils/reactions";

const AVATAR_TONES = [
  "tone-blue",
  "tone-indigo",
  "tone-emerald",
  "tone-amber",
  "tone-rose",
  "tone-violet",
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarTone(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function getTopicClass(topic) {
  switch (topic) {
    case "React":
      return "topic-react";
    case "JavaScript":
      return "topic-js";
    case "UI/UX":
      return "topic-uiux";
    case "Chia sẻ học tập":
      return "topic-study";
    case "Công nghệ":
      return "topic-tech";
    default:
      return "topic-default";
  }
}

function PostCard({
  post,
  defaultAuthor = "",
  isHighlighted = false,
  onLike,
  onEdit,
  onDelete,
  onAddComment,
  onDeleteComment,
  onViewLocation,
}) {
  const [expanded, setExpanded] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);

  // State chỉnh sửa bài viết
  const [isEditing, setIsEditing] = useState(false);
  const [editTopic, setEditTopic] = useState(post.topic || "React");
  const [editContent, setEditContent] = useState(post.content || "");
  const [editImage, setEditImage] = useState(post.image || "");
  const [isProcessingEditImage, setIsProcessingEditImage] = useState(false);
  const [editError, setEditError] = useState("");
  const editFileInputRef = useRef(null);

  // State xác nhận xóa bài viết
  const [confirmDelete, setConfirmDelete] = useState(false);

  // State bảng chọn cảm xúc (Like, Love, Haha, Wow, Sad, Angry)
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  // State bình luận
  const [showComments, setShowComments] = useState(false);
  const [commentAuthor, setCommentAuthor] = useState(
    () => loadSavedCommentAuthor() || defaultAuthor
  );
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  const comments = Array.isArray(post.comments) ? post.comments : [];
  const postContent = post.content || "";
  const isLongPost = postContent.length > 120;
  const isApiPost = String(post.id).startsWith("api-");
  const activeReaction = post.userReaction
    ? REACTION_MAP[post.userReaction] || REACTION_MAP.like
    : null;
  const topReactions = getTopReactions(post.reactions, 3);

  function handleStartEdit() {
    setEditTopic(post.topic || "React");
    setEditContent(postContent);
    setEditImage(post.image || "");
    setEditError("");
    setConfirmDelete(false);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setEditError("");
  }

  async function handleEditFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessingEditImage(true);
      setEditError("");
      const compressed = await processImageFile(file);
      setEditImage(compressed);
    } catch (err) {
      setEditError(err.message || "Không thể xử lý hình ảnh.");
    } finally {
      setIsProcessingEditImage(false);
      if (editFileInputRef.current) {
        editFileInputRef.current.value = "";
      }
    }
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    if (isProcessingEditImage) return;

    const cleanContent = sanitizeText(editContent);

    if (!editImage) {
      if (!cleanContent) {
        setEditError("Nội dung bài viết không được để trống.");
        return;
      }
      if (cleanContent.length < 5) {
        setEditError("Nội dung bài viết cần tối thiểu 5 ký tự.");
        return;
      }
    }

    if (cleanContent.length > MAX_CONTENT_LENGTH) {
      setEditError(
        `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`
      );
      return;
    }

    onEdit(post.id, {
      topic: editTopic,
      content: cleanContent,
      image: editImage,
    });
    setIsEditing(false);
    setEditError("");
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleanAuthor = sanitizeText(commentAuthor);
    const cleanComment = sanitizeText(commentText);

    if (!cleanAuthor || cleanAuthor.length < 2) {
      setCommentError("Vui lòng nhập tên của bạn (tối thiểu 2 ký tự).");
      return;
    }
    if (!cleanComment) {
      setCommentError("Vui lòng nhập nội dung bình luận.");
      return;
    }
    if (cleanComment.length > MAX_COMMENT_LENGTH) {
      setCommentError(
        `Bình luận không được vượt quá ${MAX_COMMENT_LENGTH} ký tự.`
      );
      return;
    }

    saveCommentAuthor(cleanAuthor);
    onAddComment(post.id, {
      author: cleanAuthor,
      content: cleanComment,
    });
    setCommentAuthor(cleanAuthor);
    setCommentText("");
    setCommentError("");
  }

  const editRemaining = MAX_CONTENT_LENGTH - editContent.length;
  const editCounterClass =
    editRemaining < 0
      ? "char-counter is-over"
      : editRemaining <= 30
        ? "char-counter is-near"
        : "char-counter";

  const cardClasses = [
    "post-card",
    isApiPost ? "is-api-post" : "",
    isHighlighted ? "is-highlighted" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article id={`post-${post.id}`} className={cardClasses}>
      <div className="post-meta">
        <div className="post-author-group">
          <div
            className={`author-avatar ${getAvatarTone(post.author)}`}
            aria-hidden="true"
          >
            {getInitials(post.author)}
          </div>
          <div className="author-info">
            <div className="author-row">
              <strong>{post.author}</strong>
              {post.topic && (
                <span className={`topic-badge ${getTopicClass(post.topic)}`}>
                  {post.topic}
                </span>
              )}
              {isApiPost && <span className="source-badge">REST API</span>}
            </div>
            <span className="post-time">
              {post.time}
              {post.edited && (
                <span className="edited-tag"> • Đã chỉnh sửa</span>
              )}
            </span>
          </div>
        </div>

        <div className="post-card-controls">
          {confirmDelete ? (
            <div
              className="delete-confirm-group"
              role="group"
              aria-label="Xác nhận xóa bài viết"
            >
              <span className="delete-confirm-label">Xóa bài?</span>
              <button
                type="button"
                className="post-icon-btn is-danger-solid"
                onClick={() => onDelete(post.id)}
              >
                Xác nhận
              </button>
              <button
                type="button"
                className="post-icon-btn"
                onClick={() => setConfirmDelete(false)}
              >
                Hủy
              </button>
            </div>
          ) : (
            !isEditing && (
              <>
                <button
                  type="button"
                  className="post-icon-btn"
                  onClick={handleStartEdit}
                  title="Chỉnh sửa bài viết"
                >
                  ✎ Sửa
                </button>
                <button
                  type="button"
                  className="post-icon-btn is-danger"
                  onClick={() => setConfirmDelete(true)}
                  title="Xóa bài viết"
                >
                  🗑 Xóa
                </button>
              </>
            )
          )}
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="edit-post-form" noValidate>
          <div className="edit-form-row">
            <label htmlFor={`edit-topic-${post.id}`}>Chủ đề</label>
            <select
              id={`edit-topic-${post.id}`}
              value={editTopic}
              onChange={(e) => setEditTopic(e.target.value)}
            >
              {TOPICS.map((topicOption) => (
                <option key={topicOption} value={topicOption}>
                  {topicOption}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor={`edit-content-${post.id}`}>Nội dung</label>
              <span className={editCounterClass}>
                {editContent.length}/{MAX_CONTENT_LENGTH}
              </span>
            </div>
            <textarea
              id={`edit-content-${post.id}`}
              rows="3"
              value={editContent}
              onChange={(e) => {
                setEditContent(e.target.value);
                if (editError) setEditError("");
              }}
            />
          </div>

          <div className="edit-image-row">
            <input
              ref={editFileInputRef}
              type="file"
              accept="image/*"
              className="sr-only-input"
              onChange={handleEditFileChange}
            />

            {editImage ? (
              <div className="edit-image-preview">
                <img src={editImage} alt="Ảnh bài viết đang chỉnh sửa" />
                <div className="edit-image-actions">
                  <button
                    type="button"
                    className="post-icon-btn"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isProcessingEditImage}
                  >
                    Đổi ảnh
                  </button>
                  <button
                    type="button"
                    className="post-icon-btn is-danger"
                    onClick={() => setEditImage("")}
                  >
                    Xóa ảnh
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="post-icon-btn"
                onClick={() => editFileInputRef.current?.click()}
                disabled={isProcessingEditImage}
              >
                {isProcessingEditImage ? "Đang xử lý ảnh..." : "+ Thêm hình ảnh"}
              </button>
            )}
          </div>

          {editError && <small className="error-text">{editError}</small>}

          <div className="edit-form-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={handleCancelEdit}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="primary-btn"
              disabled={isProcessingEditImage}
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      ) : (
        <>
          {postContent && (
            <p className="post-content">
              {expanded || !isLongPost
                ? postContent
                : postContent.slice(0, 120) + "..."}
            </p>
          )}

          {isLongPost && (
            <button
              type="button"
              className="expand-btn"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Thu gọn" : "Xem thêm"}
            </button>
          )}

          {post.image && (
            <div className="post-media">
              <button
                type="button"
                className="post-media-btn"
                onClick={() => setShowLightbox(true)}
                aria-label="Xem ảnh kích thước lớn"
              >
                <img
                  src={post.image}
                  alt={`Hình ảnh bài viết của ${post.author}`}
                  className="post-media-img"
                  loading="lazy"
                />
              </button>
            </div>
          )}

          {post.location && (
            <div className="post-location-row">
              <button
                type="button"
                className="post-location-badge"
                onClick={() => onViewLocation?.(post.location)}
                title="Xem vị trí này trên bản đồ Mapbox"
              >
                <span aria-hidden="true">📍</span>
                <span>
                  Có vị trí đính kèm:{" "}
                  <strong>
                    {post.location.placeName
                      ? post.location.placeName
                      : `${post.location.lat.toFixed(5)}, ${post.location.lng.toFixed(5)}`}
                  </strong>
                </span>
              </button>
            </div>
          )}
        </>
      )}

      <div className="post-actions">
        <span className="likes-count">
          {topReactions.length > 0 && (
            <span className="reaction-stack" aria-hidden="true">
              {topReactions.map((r) => (
                <span key={r.key} className="reaction-stack-dot" title={r.label}>
                  {r.emoji}
                </span>
              ))}
            </span>
          )}
          <span>
            {post.likes} cảm xúc • {comments.length} bình luận
          </span>
        </span>
        <div className="post-action-buttons">
          <button
            type="button"
            className={
              showComments ? "comment-toggle-btn is-open" : "comment-toggle-btn"
            }
            onClick={() => setShowComments((prev) => !prev)}
            aria-expanded={showComments}
          >
            💬 Bình luận ({comments.length})
          </button>

          <div
            className="reaction-wrapper"
            onMouseEnter={() => setShowReactionPicker(true)}
            onMouseLeave={() => setShowReactionPicker(false)}
          >
            {showReactionPicker && (
              <div
                className="reaction-picker"
                role="toolbar"
                aria-label="Chọn biểu cảm"
              >
                {REACTIONS.map((reaction) => {
                  const isChosen = post.userReaction === reaction.key;
                  const count = post.reactions?.[reaction.key] || 0;
                  return (
                    <button
                      key={reaction.key}
                      type="button"
                      className={
                        isChosen
                          ? "reaction-option is-selected"
                          : "reaction-option"
                      }
                      onClick={() => {
                        onLike(post.id, reaction.key);
                        setShowReactionPicker(false);
                      }}
                      title={
                        count > 0
                          ? `${reaction.label} (${count})`
                          : reaction.label
                      }
                      aria-label={reaction.label}
                    >
                      <span className="reaction-emoji" aria-hidden="true">
                        {reaction.emoji}
                      </span>
                      <span className="reaction-tooltip">{reaction.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className={
                activeReaction
                  ? `like-btn is-reacted ${activeReaction.tone}`
                  : "like-btn"
              }
              onClick={() => onLike(post.id)}
              title="Nhấn để Thích hoặc di chuột để chọn biểu cảm"
            >
              {activeReaction
                ? `${activeReaction.emoji} ${activeReaction.label}`
                : "♡ Thích"}{" "}
              ({post.likes})
            </button>
          </div>
        </div>
      </div>

      {showComments && (
        <section className="comments-section" aria-label="Bình luận bài viết">
          {comments.length === 0 ? (
            <p className="comments-empty">
              Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
            </p>
          ) : (
            <ul className="comments-list">
              {comments.map((cmt) => (
                <li key={cmt.id} className="comment-item">
                  <div
                    className={`comment-avatar ${getAvatarTone(cmt.author)}`}
                    aria-hidden="true"
                  >
                    {getInitials(cmt.author)}
                  </div>
                  <div className="comment-bubble">
                    <div className="comment-header">
                      <strong>{cmt.author}</strong>
                      <span className="comment-time">{cmt.time}</span>
                      <button
                        type="button"
                        className="comment-delete-btn"
                        onClick={() => onDeleteComment(post.id, cmt.id)}
                        aria-label={`Xóa bình luận của ${cmt.author}`}
                      >
                        Xóa
                      </button>
                    </div>
                    <p className="comment-body">{cmt.content}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={handleCommentSubmit}
            className="comment-form"
            noValidate
          >
            <div className="comment-form-fields">
              <input
                type="text"
                className="comment-author-input"
                placeholder="Tên của bạn..."
                value={commentAuthor}
                onChange={(e) => {
                  setCommentAuthor(e.target.value);
                  if (commentError) setCommentError("");
                }}
                aria-label="Tên người bình luận"
              />
              <input
                type="text"
                className="comment-text-input"
                placeholder={`Viết bình luận (tối đa ${MAX_COMMENT_LENGTH} ký tự)...`}
                value={commentText}
                onChange={(e) => {
                  setCommentText(e.target.value);
                  if (commentError) setCommentError("");
                }}
                aria-label="Nội dung bình luận"
              />
              <button type="submit" className="primary-btn comment-submit-btn">
                Gửi
              </button>
            </div>
            {commentError && (
              <small className="error-text">{commentError}</small>
            )}
          </form>
        </section>
      )}

      {showLightbox &&
        post.image &&
        createPortal(
          <div
            className="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Ảnh bài viết của ${post.author}`}
            onClick={() => setShowLightbox(false)}
          >
            <div
              className="lightbox-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lightbox-close-btn"
                onClick={() => setShowLightbox(false)}
                aria-label="Đóng xem ảnh"
              >
                ×
              </button>
              <img
                src={post.image}
                alt={`Hình ảnh bài viết của ${post.author}`}
                className="lightbox-img"
              />
            </div>
          </div>,
          document.body
        )}
    </article>
  );
}

export default PostCard;
