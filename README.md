# Letters Social Mini

Ứng dụng mạng xã hội mini xây dựng bằng React + Vite, tổng hợp đầy đủ các tính năng thực hành **Letters Social Mini (Buổi 5 → Buổi 9)** cùng các tính năng mạng xã hội nâng cao.

## Các tính năng chính

- **Bố cục mạng xã hội 3 cột (Phương án A)**:
  - **Sidebar trái cố định (`LeftSidebar`)**: Logo, điều hướng *Bảng tin*, *Đã thích*, *Bản đồ cộng đồng*, *Cài đặt*, nút *+ Đăng bài mới*, chuyển nhanh *Dark Mode* và thẻ người dùng trực tuyến.
  - **Cột giữa (Bảng tin + `CommunityBanner`)**: Ảnh bìa cộng đồng bo góc tùy biến (3 theme gradient hoặc tải ảnh bìa riêng), thanh đăng nhanh, biểu mẫu đăng bài có đính kèm ảnh nén & vị trí Mapbox, 6 biểu cảm kiểu Facebook (`👍 ❤️ 😂 😮 😢 😡`), bình luận, chỉnh sửa/xóa bài viết, xem thêm/thu gọn và phóng to ảnh Lightbox.
  - **Sidebar phải cố định (`RightSidebar` — Bộ 1–2–3–4)**: Ô tìm kiếm toàn cục, *Chủ đề nổi bật* có đếm số bài thật, *Thống kê & Đồng bộ API* và *🔥 Top 3 bài viết nổi bật* (nhấn để nhảy tới đúng bài).
- **Cài đặt giao diện & cá nhân (`SettingsModal`)**: Chế độ Sáng/Tối (Dark Mode), tên hiển thị mặc định (tự điền khi đăng bài/bình luận), đổi màu/ảnh Banner và khôi phục dữ liệu mẫu (`localStorage`).
- **Footer website 3 cột + Bản đồ Mapbox (Buổi 9)**: Thông tin thương hiệu, form góp ý nhanh (`useRef`), liên kết khám phá và bản đồ tương tác **Mapbox GL JS + Geocoder** nằm gọn ở góc phải chân trang kèm gắn vị trí vào bài đăng.
- **Kết nối REST API (Buổi 8)**: Tải bài viết từ JSONPlaceholder (`GET`) và đăng bài (`POST`) qua `src/services/postService.js` với `AbortController`, chống trùng ID và giữ nguyên dữ liệu mẫu khi API lỗi.

## Cấu hình Mapbox (Buổi 9)

1. Đăng ký/đăng nhập tài khoản [Mapbox](https://www.mapbox.com/) và sao chép **Public Access Token** (bắt đầu bằng `pk.`).
2. Tạo file `.env.local` tại thư mục gốc `letters-social` (tham khảo `.env.example`):

```env
VITE_MAPBOX_TOKEN=pk.DAN_TOKEN_PUBLIC_CUA_BAN
```

3. Khởi động lại `npm run dev` (file `.env.local` đã được `.gitignore` tự động bỏ qua).

## Chạy dự án

```bash
npm install
npm run dev
npm run lint
npm run build
```
