const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_IMAGE_WIDTH = 1200;
const MAX_IMAGE_HEIGHT = 900;
const JPEG_QUALITY = 0.82;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () =>
      reject(new Error("Không thể đọc tệp hình ảnh. Vui lòng thử lại."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("Tệp hình ảnh không hợp lệ hoặc bị hỏng."));
    img.src = src;
  });
}

/**
 * Kiểm tra, thu gọn kích thước và nén hình ảnh sang Data URL gọn nhẹ
 * để hiển thị nhanh và lưu ổn định trong localStorage.
 */
export async function processImageFile(file) {
  if (!file) {
    throw new Error("Không tìm thấy tệp hình ảnh.");
  }

  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error("Vui lòng chọn đúng định dạng hình ảnh (JPG, PNG, WebP, GIF).");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Kích thước ảnh không được vượt quá 5MB.");
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Giữ nguyên GIF động nhỏ (< 1.5MB) để không mất chuyển động
  if (file.type === "image/gif" && file.size <= 1.5 * 1024 * 1024) {
    return rawDataUrl;
  }

  const img = await loadImage(rawDataUrl);
  let { width, height } = img;

  const widthRatio = MAX_IMAGE_WIDTH / width;
  const heightRatio = MAX_IMAGE_HEIGHT / height;
  const scale = Math.min(1, widthRatio, heightRatio);

  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return rawDataUrl;
  }

  // Nền trắng nhẹ tránh viền đen khi chuyển ảnh PNG trong suốt sang JPEG
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}
