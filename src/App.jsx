import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

function mergeUniquePosts(currentPosts, incomingPosts) {
  const existingIds = new Set(currentPosts.map((post) => post.id));
  const uniqueIncoming = incomingPosts.filter(
    (post) => !existingIds.has(post.id)
  );
  return [...currentPosts, ...uniqueIncoming];
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);

  // State kết nối REST API (Buổi 8)
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const reloadControllerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeUniquePosts(current, apiPosts));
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

      const now = new Date();
      const formattedTime = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const localPost = {
        id: `local-${Date.now()}`,
        author: newPostData.author,
        topic: newPostData.topic,
        time: formattedTime,
        content: newPostData.content,
        likes: 0,
        liked: false,
        comments: [],
      };

      // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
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

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
  }

  function handleToggleForm() {
    setShowForm((prev) => !prev);
    setSendError("");
  }

  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked)
  );

  const hasActiveFilter = selectedTopic !== "Tất cả" || likedOnly;
  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith("api-")
  ).length;
  const localPostCount = posts.length - apiPostCount;

  return (
    <>
      <Header />
      <main className="page">
        <div className="toolbar">
          <div className="toolbar-group">
            <button
              type="button"
              className="primary-btn"
              onClick={handleToggleForm}
            >
              {showForm ? "Đóng biểu mẫu" : "+ Tạo bài viết"}
            </button>

            <button
              type="button"
              className="secondary-btn reload-btn"
              onClick={handleReloadPosts}
              disabled={loading || reloading}
            >
              <span
                className={reloading ? "btn-icon is-spinning" : "btn-icon"}
                aria-hidden="true"
              >
                ↻
              </span>
              {reloading ? "Đang tải lại..." : "Tải lại từ API"}
            </button>
          </div>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => setShowFeed((prev) => !prev)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>

        {showForm && (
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
              isSubmitting={sending}
            />
          </div>
        )}

        <section className="filter-bar">
          <div className="filter-controls">
            <div className="topic-control">
              <label htmlFor="topic-filter">Chủ đề: </label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="Tất cả">Tất cả</option>
                <option value="React">React</option>
                <option value="JavaScript">JavaScript</option>
                <option value="UI/UX">UI/UX</option>
                <option value="Chia sẻ học tập">Chia sẻ học tập</option>
                <option value="Công nghệ">Công nghệ</option>
              </select>
            </div>

            <label
              className={likedOnly ? "liked-filter is-active" : "liked-filter"}
            >
              <input
                type="checkbox"
                checked={likedOnly}
                onChange={(e) => setLikedOnly(e.target.checked)}
              />
              Chỉ xem bài đã thích
            </label>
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
                </div>
              )}
            </div>
            {hasActiveFilter && (
              <button
                type="button"
                className="reset-filter-btn"
                onClick={handleResetFilters}
              >
                Xóa bộ lọc
              </button>
            )}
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

        {showFeed && <NewsFeed posts={filteredPosts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  );
}

export default App;
