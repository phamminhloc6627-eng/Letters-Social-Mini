const POSTS_STORAGE_KEY = "letters-social-posts-v1";
const DELETED_IDS_STORAGE_KEY = "letters-social-deleted-ids-v1";
const COMMENT_AUTHOR_STORAGE_KEY = "letters-social-comment-author-v1";

export function normalizePost(post) {
  const hasValidLocation =
    post.location &&
    typeof post.location.lat === "number" &&
    typeof post.location.lng === "number";

  const likes = typeof post.likes === "number" ? post.likes : 0;
  const userReaction =
    typeof post.userReaction === "string" && post.userReaction
      ? post.userReaction
      : post.liked
        ? "love"
        : null;

  let reactions =
    post.reactions && typeof post.reactions === "object"
      ? { ...post.reactions }
      : {};

  const reactionSum = Object.values(reactions).reduce(
    (sum, value) => sum + (typeof value === "number" && value > 0 ? value : 0),
    0
  );

  if (reactionSum === 0 && likes > 0) {
    reactions = { [userReaction || "like"]: likes };
  }

  return {
    ...post,
    likes,
    liked: Boolean(userReaction),
    userReaction,
    reactions,
    edited: Boolean(post.edited),
    image: typeof post.image === "string" ? post.image : "",
    location: hasValidLocation
      ? {
          lat: post.location.lat,
          lng: post.location.lng,
          placeName:
            typeof post.location.placeName === "string"
              ? post.location.placeName
              : "",
        }
      : null,
    comments: Array.isArray(post.comments) ? post.comments : [],
  };
}

export function loadSavedPosts(fallbackPosts) {
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY);
    if (!raw) {
      return fallbackPosts.map(normalizePost);
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return fallbackPosts.map(normalizePost);
    }
    return parsed.map(normalizePost);
  } catch {
    return fallbackPosts.map(normalizePost);
  }
}

export function savePosts(posts) {
  try {
    localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}

export function loadDeletedIds() {
  try {
    const raw = localStorage.getItem(DELETED_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDeletedIds(ids) {
  try {
    localStorage.setItem(DELETED_IDS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}

export function loadSavedCommentAuthor() {
  try {
    return localStorage.getItem(COMMENT_AUTHOR_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveCommentAuthor(author) {
  try {
    localStorage.setItem(COMMENT_AUTHOR_STORAGE_KEY, author);
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}
