import featuredPostImg from "../assets/featured-post.svg";

export const initialPosts = [
  {
    id: "featured-1",
    author: "Phạm Minh Lộc",
    topic: "React",
    time: "09:50",
    content:
      "Chào mừng mọi người đến với Letters Social Mini 4.1! Mình vừa hoàn thiện giao diện mạng xã hội 3 cột mới, chế độ tối Dark Mode, thanh 6 biểu cảm, đăng tải hình ảnh và gắn vị trí bản đồ Mapbox TP.HCM.",
    image: featuredPostImg,
    location: {
      lat: 10.77689,
      lng: 106.70098,
      placeName: "Nhà thờ Đức Bà, Quận 1, TP. Hồ Chí Minh",
    },
    likes: 12,
    liked: false,
    reactions: { love: 6, like: 4, haha: 2 },
    comments: [
      {
        id: "cmt-featured-1",
        author: "Nguyễn Thảo Vy",
        time: "09:55",
        content:
          "Giao diện 3 cột kèm ảnh và vị trí Mapbox nhìn chuyên nghiệp quá luôn!",
      },
    ],
  },
  {
    id: 1,
    author: "Hoàng Gia Bảo",
    topic: "React",
    time: "08:15",
    content: "Hôm nay bắt đầu hành trình học React với Vite!",
    likes: 4,
    liked: false,
    reactions: { like: 2, love: 1, haha: 1 },
    comments: [
      {
        id: "cmt-101",
        author: "Nguyễn Thảo Vy",
        time: "08:22",
        content: "Chúc bạn học thật tốt nhé, Vite chạy HMR cực nhanh luôn!",
      },
    ],
  },
  {
    id: 2,
    author: "Nguyễn Thảo Vy",
    topic: "React",
    time: "09:05",
    content:
      "Mình vừa tách giao diện thành các Component đầu tiên như Header, NewsFeed, PostCard và Footer. Việc chia nhỏ giao diện giúp code gọn gàng hơn, dễ bảo trì và tái sử dụng rất thuận tiện trong các buổi học tiếp theo.",
    likes: 7,
    liked: false,
    reactions: { love: 4, like: 2, wow: 1 },
    comments: [
      {
        id: "cmt-102",
        author: "Trần Đức Anh",
        time: "09:18",
        content: "Tách component rõ ràng nhìn code dễ đọc hơn hẳn!",
      },
    ],
  },
  {
    id: 3,
    author: "Trần Đức Anh",
    topic: "React",
    time: "10:10",
    content: "Truyền dữ liệu qua Props giúp tái sử dụng giao diện rất gọn.",
    likes: 3,
    liked: false,
    comments: [],
  },
  {
    id: 4,
    author: "Lê Ngọc Hân",
    topic: "JavaScript",
    time: "11:25",
    content: "Khi State thay đổi, React tự động cập nhật lại giao diện.",
    likes: 9,
    liked: false,
    reactions: { like: 4, haha: 3, wow: 2 },
    comments: [],
  },
  {
    id: 5,
    author: "Phạm Quang Minh",
    topic: "Chia sẻ học tập",
    time: "13:40",
    content: "Cùng nhau hoàn thiện ứng dụng Letters Social Mini nào!",
    likes: 5,
    liked: false,
    comments: [],
  },
  {
    id: 6,
    author: "Đỗ Khánh Linh",
    topic: "JavaScript",
    time: "14:30",
    content:
      "Đã hiểu rõ vòng đời mount, unmount và cleanup trong useEffect cũng như cách dùng toán tử điều kiện trong JSX. Khi kết hợp state và filter hợp lý, bảng tin có thể lọc theo chủ đề và trạng thái yêu thích cực kỳ mượt mà.",
    likes: 6,
    liked: false,
    comments: [],
  },
  {
    id: 7,
    author: "Vũ Tuấn Kiệt",
    topic: "Chia sẻ học tập",
    time: "15:15",
    content: "Sẵn sàng cho buổi học tiếp theo về Form và đăng bài mới!",
    likes: 8,
    liked: false,
    comments: [],
  },
];
