import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import LeftSidebar from "./components/LeftSidebar";
import RightSidebar from "./components/RightSidebar";
import CommunityBanner from "./components/CommunityBanner";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import SettingsModal from "./components/SettingsModal";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";
import { formatCurrentTime } from "./utils/text";
import {
  clearPostsStorage,
  loadDeletedIds,
  loadSavedPosts,
  loadSettings,
  normalizePost,
  saveDeletedIds,
  savePosts,
  saveSettings,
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

function getInitials(name) {
  const parts = (name || "LS").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function App() {
  const [posts, setPosts] = useState(() => loadSavedPosts(initialPosts));
  const [deletedIds, setDeletedIds] = useState(() => loadDeletedIds());
  const [settings, setSettings] = useState(() => loadSettings());

  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
  const [mapFocusLocation, setMapFocusLocation] = useState(null);
  const [highlightedPostId, setHighlightedPostId] = useState(null);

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
  const highlightTimerRef = useRef(null);

  useEffect(() => {
    deletedIdsRef.current = deletedIds;
    saveDeletedIds(deletedIds);
  }, [deletedIds]);

  // Tự động lưu toàn bộ bài viết, lượt thích, chỉnh sửa & bình luận vào localStorage
  useEffect(() => {
    savePosts(posts);
  }, [posts]);

  // Đồng bộ cài đặt (Dark Mode, tên hiển thị, banner) vào DOM & localStorage
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    saveSettings(settings);
  }, [settings]);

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
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  function handleUpdateSettings(partial) {
    setSettings((prev) => ({ ...prev, ...partial }));
  }

  function handleToggleTheme() {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }

  async function handleResetSampleData() {
    clearPostsStorage();
    setDeletedIds([]);
    deletedIdsRef.current = [];
    setPosts(initialPosts.map(normalizePost));
    setSearchQuery("");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setShowFeed(true);
    setShowForm(false);
    setAttachedLocation(null);

    // Tải lại 5 bài viết mẫu từ API
    await handleReloadPosts();
  }

  async function handleReloadPosts() {
    if (loading || reloading) return;

    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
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
        const chosenKey =
          reactionKey || (currentReaction ? currentReaction : "like");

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
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  function handleJumpToPost(postId) {
    setShowFeed(true);
    setSearchQuery("");
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setHighlightedPostId(postId);

    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedPostId(null);
    }, 2400);

    setTimeout(() => {
      document
        .getElementById(`post-${postId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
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
  const totalReactions = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
  const totalComments = posts.reduce(
    (sum, post) => sum + (post.comments?.length || 0),
    0
  );

  return (
    <>
      {/* Thanh Header cố định toàn trang */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        likedOnly={likedOnly}
        onSelectFeedMode={handleSelectFeedMode}
        totalPosts={posts.length}
        likedCount={likedCount}
        showForm={showForm}
        onToggleForm={handleToggleForm}
        loading={loading}
        reloading={reloading}
        onReloadPosts={handleReloadPosts}
        onJumpToMap={scrollToFooterMap}
        onOpenSettings={() => setShowSettings(true)}
        onBrandClick={handleBrandClick}
        displayName={settings.displayName}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Bố cục 3 cột Phương án A trên Desktop */}
      <div className="app-shell">
        <LeftSidebar
          likedOnly={likedOnly}
          onSelectFeedMode={handleSelectFeedMode}
          totalPosts={posts.length}
          likedCount={likedCount}
          showForm={showForm}
          onToggleForm={handleToggleForm}
          onJumpToMap={scrollToFooterMap}
          onOpenSettings={() => setShowSettings(true)}
          onBrandClick={handleBrandClick}
          displayName={settings.displayName}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="feed-column">
          <CommunityBanner
            bannerTheme={settings.bannerTheme}
            customBannerImage={settings.customBannerImage}
            totalPosts={posts.length}
            totalReactions={totalReactions}
            onOpenSettings={() => setShowSettings(true)}
          />

          {!showForm ? (
            <section className="quick-composer" aria-label="Tạo bài viết nhanh">
              <div className="composer-avatar" aria-hidden="true">
                {getInitials(settings.displayName)}
              </div>
              <button
                type="button"
                className="composer-trigger"
                onClick={handleToggleForm}
              >
                {settings.displayName} ơi, bạn đang nghĩ gì hôm nay?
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
                defaultAuthor={settings.displayName}
                attachedLocation={attachedLocation}
                onClearLocation={() => setAttachedLocation(null)}
                onOpenMap={scrollToFooterMap}
                isSubmitting={sending}
              />
            </div>
          )}

          {hasActiveFilter && (
            <div className="active-filter-bar">
              <span className="filter-counter">
                Đang hiển thị <strong>{filteredPosts.length}</strong>/
                {posts.length} bài viết
                {selectedTopic !== "Tất cả" && ` • #${selectedTopic}`}
                {likedOnly && " • Đã thích"}
                {normalizedSearch && ` • "${searchQuery.trim()}"`}
              </span>
              <button
                type="button"
                className="reset-filter-btn"
                onClick={handleResetFilters}
              >
                Xóa bộ lọc
              </button>
            </div>
          )}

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
              defaultAuthor={settings.displayName}
              highlightedPostId={highlightedPostId}
              onLike={handleReact}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onViewLocation={handleViewPostLocation}
            />
          )}
        </main>

        <RightSidebar
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
          posts={posts}
          localPostCount={localPostCount}
          apiPostCount={apiPostCount}
          totalReactions={totalReactions}
          totalComments={totalComments}
          loading={loading}
          reloading={reloading}
          onReloadPosts={handleReloadPosts}
          showFeed={showFeed}
          onToggleFeed={() => setShowFeed((prev) => !prev)}
          onJumpToPost={handleJumpToPost}
        />
      </div>

      <Footer
        showMap={showMap}
        onToggleMap={() => setShowMap((prev) => !prev)}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        mapFocusLocation={mapFocusLocation}
        onUseLocationForPost={handleUseLocationForPost}
        onNavigateFeed={() => handleSelectFeedMode("all")}
        onNavigateLiked={() => handleSelectFeedMode("liked")}
        onOpenCompose={() => {
          setShowForm(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <SettingsModal
        key={`${settings.displayName}-${showSettings ? "open" : "closed"}`}
        isOpen={showSettings}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetSampleData={handleResetSampleData}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
}

export default App;
