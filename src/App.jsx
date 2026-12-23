import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);

  console.log("Render App");

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic,
      time: formattedTime,
      content: newPostData.content,
      likes: 0,
      liked: false,
    };

    // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến
    setPosts((prev) => [newPost, ...prev]);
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

  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic) &&
      (!likedOnly || post.liked)
  );

  const hasActiveFilter = selectedTopic !== "Tất cả" || likedOnly;

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <div className="toolbar">
          <button
            type="button"
            className="primary-btn"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? "Đóng biểu mẫu" : "+ Tạo bài viết"}
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => setShowFeed((prev) => !prev)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
        </div>

        {showForm && <CreatePostForm onAddPost={handleAddPost} />}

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
            <span className="filter-counter">
              Đang hiển thị <strong>{filteredPosts.length}</strong>/{posts.length}{" "}
              bài viết
            </span>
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

        {showFeed && <NewsFeed posts={filteredPosts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  );
}

export default App;
