# Letters Social Mini

Ứng dụng mạng xã hội mini xây dựng bằng React + Vite, tổng hợp đầy đủ các tính năng thực hành **Letters Social Mini (Buổi 5 → Buổi 9)** cùng các tính năng mạng xã hội nâng cao.

## Các tính năng chính

- **Bảng tin & Component (Buổi 5)**: Hiển thị bài viết (`Header`, `NewsFeed`, `PostCard`, `Footer`), đồng bộ tiêu đề tab theo số bài viết (`useEffect`), ẩn/hiện bảng tin theo vòng đời mount/unmount.
- **Tạo bài viết & Đăng tải hình ảnh**: Biểu mẫu đăng bài (`CreatePostForm`) hỗ trợ chọn hoặc kéo thả hình ảnh từ máy tính (tự động thu gọn & nén ảnh, xem trước, xóa/đổi ảnh), kèm phóng to ảnh dạng lightbox trên từng bài viết, khử trùng dữ liệu (`sanitizeText`), kiểm tra hợp lệ (`validation`) và đếm ký tự; góp ý nhanh ở `Footer` dùng `useRef`.
- **Conditional Rendering & Bộ lọc (Buổi 7)**: Ẩn/hiện biểu mẫu đăng bài, lọc theo chủ đề, lọc bài đã thích (`likedOnly`), nút Thích / Bỏ thích, Xem thêm / Thu gọn bài dài (> 120 ký tự), bộ đếm bài hiển thị và nút Xóa bộ lọc.
- **Kết nối REST API (Buổi 8)**: Tải bài viết từ JSONPlaceholder (`GET`) và đăng bài (`POST`) qua `src/services/postService.js` với `AbortController`, nút tải lại từ API chống trùng ID, hiển thị trạng thái loading/lỗi và thống kê bài cục bộ / bài từ API.
- **Tìm kiếm bài viết**: Tìm tức thì theo nội dung, tên tác giả hoặc chủ đề ngay trên thanh lọc.
- **Chỉnh sửa & Xóa bài viết**: Chỉnh sửa trực tiếp chủ đề & nội dung bài viết (kèm nhãn `Đã chỉnh sửa`), xóa bài viết có xác nhận ngay trên thẻ.
- **Bình luận bài viết**: Xem, thêm bình luận (có khử trùng, validate & tự nhớ tên người bình luận) và xóa từng bình luận trên mỗi bài viết.
- **Bản đồ Mapbox & Gắn vị trí bài đăng (Buổi 9)**: Tích hợp `mapbox-gl` và `@mapbox/mapbox-gl-geocoder` trong `MapView.jsx` (khởi tạo bản đồ TP.HCM, điều khiển zoom, nhấn chọn tọa độ với Marker đỏ, tìm kiếm địa điểm qua Geocoder, dọn dẹp sạch khi ẩn/hiện bản đồ và gắn vị trí `location: { lng, lat, placeName }` trực tiếp vào bài đăng).
- **Lưu tự động vào `localStorage`**: Tự động lưu toàn bộ bài viết, ảnh, vị trí đính kèm, lượt thích, chỉnh sửa, bài đã xóa và bình luận để giữ nguyên dữ liệu sau khi tải lại trang.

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
