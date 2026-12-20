# Hướng dẫn quản trị blog PsyChill (`/admin`)

Trang quản trị sử dụng **Decap CMS** giúp bạn thêm/sửa/xóa **Bài viết** và **Thẻ nhân vật** trực quan như WordPress mà không cần sửa code hay mở file JSON thủ công.

> **Lưu ý nhỏ về cấu trúc JSON:** Để Decap CMS đọc và ghi trực tiếp vào `data/posts.json` và `data/characters.json`, hai file này đã được bọc trong object gốc `{ "posts": [...] }` và `{ "characters": [...] }`. Hàm `loadData()` trong `app.js` cũng đã được cập nhật tương thích ngược (đọc được cả dạng mảng cũ lẫn object mới), giữ nguyên toàn bộ giao diện, màu sắc, font chữ và tính năng sẵn có.

---

## Bước 1: Tạo repository trên GitHub & đẩy code lên

1. Đăng nhập [GitHub](https://github.com/) → bấm nút **New** để tạo một repository mới (ví dụ: `psychill-blog`).
   - Có thể chọn **Public** hoặc **Private** đều được.
2. Mở terminal (hoặc Git Bash / VS Code Terminal) tại thư mục `psychill-blog` và chạy:
   ```bash
   git init
   git add .
   git commit -m "Initial PsyChill blog with 25 posts and Decap CMS"
   git branch -M main
   git remote add origin https://github.com/USERNAME/psychill-blog.git
   git push -u origin main
   ```
   *(Thay `USERNAME` bằng tên tài khoản GitHub của bạn).*

---

## Bước 2: Điền tên repo vào `admin/config.yml`

Mở file `admin/config.yml` và sửa các dòng sau:

```yaml
backend:
  name: github
  repo: USERNAME/psychill-blog   # <-- Thay bằng tên tài khoản / tên repo thật của bạn
  branch: main
```

Bạn cũng nên thay `YOUR_SITE_DOMAIN` ở `site_url` và `display_url` thành tên miền thật sau khi deploy (ví dụ: `https://psychill-blog.pages.dev`).

Lưu file và đẩy lại lên GitHub:
```bash
git add admin/config.yml
git commit -m "Configure Decap CMS GitHub repo"
git push
```

---

## Bước 3: Deploy lên Cloudflare Pages hoặc Vercel

### Cách A: Cloudflare Pages (khuyên dùng)
1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Chọn repo `psychill-blog`.
3. Cấu hình build:
   - **Framework preset:** `None`
   - **Build command:** *(để trống)*
   - **Build output directory:** `/` *(nếu `index.html` nằm ở gốc repo)*
4. Bấm **Save and Deploy**.

### Cách B: Vercel
1. Vào [vercel.com](https://vercel.com/) → **Add New Project** → chọn repo `psychill-blog`.
2. Cấu hình:
   - **Framework Preset:** `Other`
   - **Build Command / Output Directory:** để trống mặc định.
3. Bấm **Deploy**.

> **Quan trọng về đăng nhập GitHub trên Cloudflare Pages / Vercel:**
> Do Decap CMS dùng OAuth của GitHub để đăng nhập từ trình duyệt, khi host ngoài Netlify bạn cần cấu hình thêm một **OAuth proxy** miễn phí (ví dụ: `sveltia-cms-auth` chạy trên Cloudflare Workers hoặc `netlify-cms-github-oauth-provider` trên Vercel), sau đó bỏ dấu `#` ở dòng `base_url:` trong `admin/config.yml` và dán URL của OAuth proxy vào.
> Nếu bạn muốn **dùng thử ngay trên máy cá nhân** không cần OAuth:
> 1. Bỏ dấu `#` ở dòng `local_backend: true` trong `admin/config.yml`.
> 2. Mở 2 terminal: một chạy `npx decap-server`, một chạy Live Server (hoặc `npx serve .`).
> 3. Truy cập `http://localhost:PORT/admin/`.

---

## Bước 4: Mở `/admin` để đăng bài & sửa thẻ nhân vật

Sau khi deploy (và cấu hình OAuth proxy nếu dùng trên domain thật):

1. Mở trình duyệt và truy cập:
   ```text
   https://ten-mien-cua-ban/admin/
   ```
2. Bấm **Login with GitHub** và cấp quyền truy cập repo.
3. Trong giao diện quản trị bên trái sẽ có đúng 2 mục:
   - **Bài viết Blog** → chỉnh sửa `data/posts.json`:
     - Bấm vào bài có sẵn để sửa, hoặc bấm **Add Bài viết** để thêm bài mới.
     - Điền đủ: Tiêu đề, ID (không dấu, gạch ngang), Ngày đăng, Tác giả, Chuyên mục (dropdown 5 chuyên mục), Ảnh bìa (upload trực tiếp từ máy), Tóm tắt ngắn, Nội dung (thêm từng khối Đoạn văn / Tiêu đề phụ / Trích dẫn / Danh sách), Nguồn tham khảo.
   - **Thẻ nhân vật** → chỉnh sửa `data/characters.json`:
     - Bấm vào nhân vật để sửa hoặc thêm thẻ mới.
     - Điền đủ: Tên nhân vật, ID, Mã hồ sơ, Giai đoạn sống, Trường phái (dropdown 11 trường phái), Nhãn Patch (`STARTER`, `PATCH v1.1`, `PATCH v1.2`,...), Ảnh avatar (upload trực tiếp từ máy — nếu để trống web tự dùng avatar SVG pixel cũ), Trích dẫn ngắn, Tiểu sử, Bộ kỹ năng, Fun fact, Nguồn tham khảo.
4. Bấm **Save / Publish** ở góc trên.
   - Decap CMS sẽ tự động commit thay đổi (và ảnh trong `assets/uploads/`) lên GitHub.
   - Cloudflare Pages / Vercel tự động phát hiện commit mới và **rebuild & cập nhật web trong ~30–60 giây**.
