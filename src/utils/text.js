export const MAX_CONTENT_LENGTH = 250;
export const MAX_COMMENT_LENGTH = 200;

export const TOPICS = [
  "React",
  "JavaScript",
  "UI/UX",
  "Chia sẻ học tập",
  "Công nghệ",
];

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào
export function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "") // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, " ") // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

export function formatCurrentTime() {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
