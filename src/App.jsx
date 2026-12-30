import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";
import { TOPICS, formatCurrentTime } from "./utils/text";
import {
  loadDeletedIds,
  loadSavedPosts,
  normalizePost,
  saveDeletedIds,
  savePosts,
} from "./utils/storage";

function mergeUniquePosts(currentPosts, incomingPosts, blockedIds = []) {
  const existingIds = new Set(currentPosts.map((post) => String(post.id)));
  const deletedSet = new Set(blockedIds.map((id) => String(id)));
  const uniqueIncoming = incomingPosts
    .filter(
      (post) =>
        !existingIds.has(String(post.id)) && !deletedSet.has(String(post.id))
    )
    .map(normalizePost);
  return [...currentPosts, ...uniqueIncoming];
}

function App() {
  const [posts, setPosts] = useState(() => loadSavedPosts(initialPosts));
  const [deletedIds, setDeletedIds] = useState(() => loadDeletedIds());
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  const [mapFocusLocation, setMapFocusLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);

  // State kết nối REST API (Buổi 8)
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const reloadControllerRef = useRef(null);
  const deletedIdsRef = useRef(deletedIds);

  useEffect(() => {
    deletedIdsRef.current = deletedIds;
    saveDeletedIds(deletedIds);
  }, [deletedIds]);

  // Tự động lưu toàn bộ bài viết, lượt thích, chỉnh sửa & bình luận vào localStorage
  useEffect(() => {
    savePosts(posts);
  }, [posts]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) =>
          mergeUniquePosts(current, apiPosts, deletedIdsRef.current)
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => {
      controller.abort();
      reloadControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  async function handleReloadPosts() {
    if (loading || reloading) return;

    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      // Cho phép tải lại cả bài API đã xóa trước đó nếu người dùng chủ động nhấn Tải lại
      setDeletedIds((prev) =>
        prev.filter((id) => !String(id).startsWith("api-"))
      );
      setPosts((current) => mergeUniquePosts(current, apiPosts));
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setReloading(false);
      }
    }
  }

  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);

      const localPost = normalizePost({
        id: `local-${Date.now()}`,
        author: newPostData.author,
        topic: newPostData.topic,
        time: formatCurrentTime(),
        content: newPostData.content,
        image: newPostData.image || "",
        location: newPostData.location || null,
        likes: 0,
        liked: false,
        edited: false,
        comments: [],
      });

      // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setAttachedLocation(null);
      setShowFeed(true);
      setSearchQuery("");
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleReact(id, reactionKey) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== id) return post;

        const currentReaction = post.userReaction || null;
        const nextReactions = { ...(post.reactions || {}) };

        // Nếu bấm lại đúng cảm xúc đang chọn (hoặc bấm nút Thích khi đã có cảm xúc) => bỏ cảm xúc
        const chosenKey = reactionKey || (currentReaction ? currentReaction : "like");

        if (currentReaction === chosenKey) {
          nextReactions[currentReaction] = Math.max(
            0,
            (nextReactions[currentReaction] || 1) - 1
          );
          return {
            ...post,
            liked: false,
            userReaction: null,
            likes: Math.max(0, post.likes - 1),
            reactions: nextReactions,
          };
        }

        // Nếu đổi từ cảm xúc cũ sang cảm xúc mới
        if (currentReaction) {
          nextReactions[currentReaction] = Math.max(
            0,
            (nextReactions[currentReaction] || 1) - 1
          );
          nextReactions[chosenKey] = (nextReactions[chosenKey] || 0) + 1;
          return {
            ...post,
            liked: true,
            userReaction: chosenKey,
            reactions: nextReactions,
          };
        }

        // Chọn cảm xúc mới lần đầu
        nextReactions[chosenKey] = (nextReactions[chosenKey] || 0) + 1;
        return {
          ...post,
          liked: true,
          userReaction: chosenKey,
          likes: post.likes + 1,
          reactions: nextReactions,
        };
      })
    );
  }

  function handleEditPost(id, updates) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              topic: updates.topic,
              content: updates.content,
              image:
                updates.image !== undefined ? updates.image : post.image || "",
              edited: true,
            }
          : post
      )
    );
  }

  function handleDeletePost(id) {
    setPosts((current) => current.filter((post) => post.id !== id));
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function handleAddComment(postId, commentData) {
    const newComment = {
      id: `cmt-${Date.now()}`,
      author: commentData.author,
      content: commentData.content,
      time: formatCurrentTime(),
    };

    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [...(post.comments || []), newComment],
            }
          : post
      )
    );
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: (post.comments || []).filter(
                (comment) => comment.id !== commentId
              ),
            }
          : post
      )
    );
  }

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }

  function handleBrandClick() {
    handleResetFilters();
    setShowFeed(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSelectFeedMode(mode) {
    setShowFeed(true);
    setLikedOnly(mode === "liked");
  }

  function handleToggleForm() {
    setShowForm((prev) => !prev);
    setSendError("");
  }

  function scrollToFooterMap() {
    setShowMap(true);
    setTimeout(() => {
      document
        .getElementById("footer-map")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  function handleUseLocationForPost() {
    if (!selectedLocation) return;
    setAttachedLocation(selectedLocation);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleViewPostLocation(location) {
    setSelectedLocation(location);
    setMapFocusLocation(location);
    scrollToFooterMap();
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredPosts = posts.filter((post) => {
    const matchesTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchesLiked = !likedOnly || post.liked;
    const matchesSearch =
      !normalizedSearch ||
      post.author.toLowerCase().includes(normalizedSearch) ||
      post.content.toLowerCase().includes(normalizedSearch) ||
      (post.topic || "").toLowerCase().includes(normalizedSearch);

    return matchesTopic && matchesLiked && matchesSearch;
  });

  const hasActiveFilter =
    selectedTopic !== "Tất cả" || likedOnly || normalizedSearch !== "";
  const likedCount = posts.filter((post) => post.liked).length;
  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith("api-")
  ).length;
  const localPostCount = posts.length - apiPostCount;

  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        likedOnly={likedOnly}
        onSelectFeedMode={handleSelectFeedMode}
        totalPosts={posts.length}
        likedCount={likedCount}
        showMap={showMap}
        onToggleMap={scrollToFooterMap}
        showForm={showForm}
        onToggleForm={handleToggleForm}
        loading={loading}
        reloading={reloading}
        onReloadPosts={handleReloadPosts}
        onBrandClick={handleBrandClick}
      />

      <main className="page">
        {!showForm ? (
          <section className="quick-composer" aria-label="Tạo bài viết nhanh">
            <div className="composer-avatar" aria-hidden="true">
              LS
            </div>
            <button
              type="button"
              className="composer-trigger"
              onClick={handleToggleForm}
            >
              Bạn đang nghĩ gì hôm nay?
            </button>
            <button
              type="button"
              className="primary-btn composer-submit-cta"
              onClick={handleToggleForm}
            >
              + Đăng bài
            </button>
          </section>
        ) : (
          <div>
            {sending && (
              <p role="status" className="status-banner is-loading">
                Đang gửi bài viết...
              </p>
            )}
            {sendError && (
              <p role="alert" className="status-banner is-error">
                {sendError}
              </p>
            )}
            <CreatePostForm
              onAddPost={handleAddPost}
              onClose={handleToggleForm}
              attachedLocation={attachedLocation}
              onClearLocation={() => setAttachedLocation(null)}
              onOpenMap={scrollToFooterMap}
              isSubmitting={sending}
            />
          </div>
        )}

        <section className="filter-bar">
          <div className="topic-pills-row" role="group" aria-label="Lọc theo chủ đề">
            {["Tất cả", ...TOPICS].map((topicOption) => (
              <button
                key={topicOption}
                type="button"
                className={
                  selectedTopic === topicOption
                    ? "topic-pill-btn is-active"
                    : "topic-pill-btn"
                }
                onClick={() => setSelectedTopic(topicOption)}
                aria-pressed={selectedTopic === topicOption}
              >
                {topicOption}
              </button>
            ))}
          </div>

          <div className="filter-status">
            <div className="filter-summary">
              <span className="filter-counter">
                Đang hiển thị <strong>{filteredPosts.length}</strong>/
                {posts.length} bài viết
              </span>
              {(localPostCount > 0 || apiPostCount > 0) && (
                <div className="post-stats">
                  {localPostCount > 0 && (
                    <span className="stat-pill is-local">
                      Bài cục bộ: <strong>{localPostCount}</strong>
                    </span>
                  )}
                  {apiPostCount > 0 && (
                    <span className="stat-pill is-api">
                      Bài từ API: <strong>{apiPostCount}</strong>
                    </span>
                  )}
                  <span
                    className="stat-pill is-saved"
                    title="Tự động lưu bài viết, chỉnh sửa và bình luận vào localStorage"
                  >
                    ✓ Đã lưu cục bộ
                  </span>
                </div>
              )}
            </div>

            <div className="filter-right-actions">
              {hasActiveFilter && (
                <button
                  type="button"
                  className="reset-filter-btn"
                  onClick={handleResetFilters}
                >
                  Xóa bộ lọc
                </button>
              )}
              <button
                type="button"
                className="feed-visibility-btn"
                onClick={() => setShowFeed((prev) => !prev)}
              >
                {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
              </button>
            </div>
          </div>
        </section>

        {loading && (
          <p role="status" className="status-banner is-loading">
            <span className="spinner" aria-hidden="true" />
            Đang tải bài viết từ API...
          </p>
        )}
        {reloading && (
          <p role="status" className="status-banner is-loading">
            <span className="spinner" aria-hidden="true" />
            Đang tải lại bài viết từ API...
          </p>
        )}
        {error && (
          <p role="alert" className="status-banner is-error">
            <span className="status-icon" aria-hidden="true">
              !
            </span>
            {error}. Đang dùng dữ liệu mẫu.
          </p>
        )}

        {showFeed && (
          <NewsFeed
            posts={filteredPosts}
            hasActiveFilter={hasActiveFilter}
            onLike={handleReact}
            onEdit={handleEditPost}
            onDelete={handleDeletePost}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onViewLocation={handleViewPostLocation}
          />
        )}
      </main>
      <Footer
        showMap={showMap}
        onToggleMap={() => setShowMap((prev) => !prev)}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        mapFocusLocation={mapFocusLocation}
        onUseLocationForPost={handleUseLocationForPost}
        onNavigateFeed={() => {
          handleSelectFeedMode("all");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateLiked={() => {
          handleSelectFeedMode("liked");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenCompose={() => {
          setShowForm(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </>
  );
}

export default App;
