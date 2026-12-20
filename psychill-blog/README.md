# PsyChill — Chill cùng tâm lý học

Website blog tĩnh (HTML/CSS/JS thuần) phong cách báo giấy cổ điển 1930s Art Deco / Noir pha chất game cozy pixel, sẵn sàng triển khai miễn phí lên **Cloudflare Pages** hoặc **Vercel**.

- **Slogan:** HỌC CÁCH CHILL - FEEL TÂM LÝ
- **Email:** chillcungtamlyhoc@gmail.com
- **Facebook:** https://www.facebook.com/share/1MK9QJYfgT/
- **TikTok:** https://www.tiktok.com/@chillcungtamly?_r=1&_t=ZS-9CKssqj8oB5

---

## 1. Cấu trúc thư mục

```text
psychill-blog/
├── index.html          # Khung giao diện chính
├── style.css           # Biến màu Giấy báo ấm / Đêm Noir, layout, responsive
├── app.js              # Logic fetch JSON, avatar SVG, lọc, tìm kiếm, modal
├── README.md           # Hướng dẫn sử dụng & deploy
├── assets/
│   └── cover.png       # Ảnh bìa "CHOOSE YOUR THERAPIST" (tự dùng SVG fallback nếu thiếu)
└── data/
    ├── characters.json # Dữ liệu 15 thẻ nhân vật (Starter, PATCH v1.1, PATCH v1.2)
    └── posts.json      # Dữ liệu bài viết blog
```

---

## 2. Cách chạy thử trên máy (Local)

> **Lưu ý quan trọng:** Do trình duyệt chặn `fetch()` đọc file `.json` khi mở trực tiếp `index.html` qua giao thức `file://`, bạn cần chạy qua một server tĩnh cục bộ:

- **Cách 1 (khuyên dùng):** Cài extension **Live Server** trong VS Code → mở thư mục `psychill-blog/` → bấm chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 2 (Node.js):** Chạy lệnh `npx serve psychill-blog`.
- **Cách 3 (Python):** `cd psychill-blog` rồi chạy `python -m http.server 8000` và mở `http://localhost:8000`.

---

## 3. Cách tự cập nhật nội dung

### Thêm bài viết mới (`data/posts.json`)
Thêm một object mới vào mảng JSON trong `data/posts.json`:

```json
{
  "id": "ten-bai-viet-khong-dau",
  "title": "Tiêu đề bài viết mới",
  "excerpt": "Đoạn mô tả ngắn hiển thị ngoài thẻ bài viết.",
  "category": "Tản mạn",
  "date": "2026-12-20",
  "readTime": 5,
  "author": "Ban biên tập PsyChill",
  "issue": "SỐ 07 • CHILL CUỐI TUẦN",
  "tags": ["Tag1", "Tag2"],
  "relatedCharacters": ["beck", "rogers"],
  "content": [
    { "type": "p", "text": "Đoạn văn mở đầu..." },
    { "type": "h3", "text": "Tiêu đề phụ" },
    { "type": "quote", "text": "Câu trích dẫn nổi bật" },
    { "type": "list", "items": ["Ý 1", "Ý 2"] }
  ],
  "references": [
    "Nguồn tham khảo 1"
  ]
}
```

Các chuyên mục hợp lệ để khớp bộ lọc con dấu: `Tản mạn`, `Lý thuyết`, `Recap NCKH`, `Phim & Game`, `Hoạt động trải nghiệm`.

### Thêm nhân vật mới (`data/characters.json`)
Thêm một object vào `data/characters.json` theo đúng mẫu 15 nhân vật sẵn có (`id`, `code`, `name`, `era`, `school`, `patch`, `quote`, `bio`, `skills`, `funFact`, `references`, `relatedPosts`). Sau đó bạn có thể tùy chỉnh kiểu tóc/kính/phụ kiện cho avatar SVG trong object `AVATAR_STYLES` ở `app.js`.

---

## 4. Hướng dẫn Deploy (Cloudflare Pages / Vercel)

### Deploy lên Cloudflare Pages
1. Đẩy thư mục `psychill-blog/` lên GitHub repository (hoặc kéo thả trực tiếp trong mục **Direct Upload**).
2. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
3. Kết nối repo → cấu hình:
   - **Framework preset:** `None`
   - **Build command:** *(để trống)*
   - **Build output directory:** `/` *(hoặc `psychill-blog` nếu repo chứa thêm thư mục ngoài)*
4. Bấm **Save and Deploy**.

### Deploy lên Vercel
1. Vào **vercel.com → Add New Project**.
2. Import GitHub repo chứa `psychill-blog/`.
3. Cấu hình:
   - **Framework Preset:** `Other`
   - **Root Directory:** `psychill-blog` *(nếu đặt trong thư mục con)*
   - **Build Command / Output Directory:** để mặc định trống.
4. Bấm **Deploy**.
