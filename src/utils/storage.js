const POSTS_STORAGE_KEY = "letters-social-posts-v1";
const DELETED_IDS_STORAGE_KEY = "letters-social-deleted-ids-v1";
const COMMENT_AUTHOR_STORAGE_KEY = "letters-social-comment-author-v1";
const SETTINGS_STORAGE_KEY = "letters-social-settings-v1";

export const DEFAULT_SETTINGS = {
  theme: "light",
  displayName: "Phạm Minh Lộc",
  bannerTheme: "indigo",
  customBannerImage: "",
};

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

    const normalizedSaved = parsed.map(normalizePost);
    const deletedSet = new Set(loadDeletedIds().map((id) => String(id)));
    const existingIds = new Set(normalizedSaved.map((post) => String(post.id)));

    // Tự động bổ sung bài đăng nổi bật mới (featured-*) nếu người dùng chưa từng xóa
    const missingFeatured = fallbackPosts
      .filter(
        (post) =>
          String(post.id).startsWith("featured-") &&
          !existingIds.has(String(post.id)) &&
          !deletedSet.has(String(post.id))
      )
      .map(normalizePost);

    return [...missingFeatured, ...normalizedSaved];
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

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { ...DEFAULT_SETTINGS };
    }
    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      displayName:
        typeof parsed.displayName === "string" && parsed.displayName.trim()
          ? parsed.displayName.trim()
          : DEFAULT_SETTINGS.displayName,
      bannerTheme: ["indigo", "emerald", "sunset", "custom"].includes(
        parsed.bannerTheme
      )
        ? parsed.bannerTheme
        : DEFAULT_SETTINGS.bannerTheme,
      customBannerImage:
        typeof parsed.customBannerImage === "string"
          ? parsed.customBannerImage
          : "",
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Bỏ qua lỗi quota / private mode
  }
}

export function clearPostsStorage() {
  try {
    localStorage.removeItem(POSTS_STORAGE_KEY);
    localStorage.removeItem(DELETED_IDS_STORAGE_KEY);
  } catch {
    // Bỏ qua lỗi private mode
  }
}
