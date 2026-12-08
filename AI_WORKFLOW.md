# Stickman Remotion Studio — Hướng dẫn Nhanh (AI Workflow)

Hệ thống dựng video hoạt hình Người Que (Stickman) / 2D Explainer dùng Remotion trên macOS Apple Silicon, quản lý đa tập (`src/data/episodes/<episode-id>/`) và kết nối trực tiếp Google Drive Stream để **không tốn dung lượng ổ cứng máy Mac**.

## 1. Cấu trúc Google Drive & Dữ liệu nhiều tập

- **Google Drive** (cấu hình tại `.env`):
  - `DRIVE_ROOT/01_Assets/` ↔ `public/drive_assets/` (nhân vật vẽ thêm, background, SFX, nhạc nền, hình minh họa)
  - `DRIVE_ROOT/02_Scripts_Voice/` ↔ `public/drive_voice/` (kịch bản & file giọng đọc `.mp3/.wav`)
  - `DRIVE_ROOT/03_Exports/` ← video `.mp4` thành phẩm tự động chuyển sang đây kèm timestamp
- **Dữ liệu từng tập** trong repo:
  - `src/data/episodes/<episode-id>/storyboard.json`
  - `src/data/episodes/<episode-id>/captions.json`
  - `src/data/active-episode.ts` — trỏ tập hiện hành cho Remotion Studio (đổi tập bằng `npm run episode -- <id>`).

## 2. Các lệnh `npm` thường dùng

| Lệnh | Chức năng |
| :--- | :--- |
| `npm run episode` | Xem danh sách các tập và tập đang kích hoạt |
| `npm run episode -- ep01` | Tạo mới (nếu chưa có) và chuyển tập hiện hành sang `ep01` |
| `npm run dev` | Mở Remotion Studio trên trình duyệt để xem trước tập đang kích hoạt |
| `npm run transcribe -- ep01.mp3 -e ep01` | Tách timestamp từng từ sang `src/data/episodes/ep01/captions.json` |
| `npm run export:9x16` *(hoặc `-- ep01`)* | Render TikTok/Reels/Shorts → đẩy sang `03_Exports/` → xóa sạch `tmp_out/` |
| `npm run export:16x9` *(hoặc `-- ep01`)* | Render YouTube 16:9 → đẩy sang `03_Exports/` → xóa sạch `tmp_out/` |
| `npm run export:all` *(hoặc `-- ep01`)* | Render cả 16:9 & 9:16 cùng lúc → đẩy sang `03_Exports/` → xóa sạch `tmp_out/` |
| `npm run link-drive` | Tạo lại symlink tới Google Drive nếu đổi máy hoặc đổi `DRIVE_ROOT` trong `.env` |
| `npm run sync-assets` *(hoặc `-- ep01`)* | *(Dự phòng)* Copy đúng các asset được dùng trong tập hiện tại sang thư mục tạm |
| `npm run lint` | Kiểm tra lỗi TypeScript & ESLint trước khi render |

> Mẹo: Ngoài cách truyền `-- ep01`, bạn cũng có thể truyền biến môi trường `EPISODE=ep01 npm run export:9x16` để xuất trực tiếp bất kỳ tập nào mà không cần đổi `active-episode.ts`.

## 3. Cài môi trường Python gọn nhẹ cho `transcribe.py` (chạy 1 lần)

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

Sau đó, mỗi khi có file giọng đọc mới trong `02_Scripts_Voice/` (ví dụ `ep01.mp3`), chạy:

```bash
npm run transcribe -- ep01.mp3 --episode ep01
# Hoặc bỏ trống tên file để tự chọn file audio mới nhất cho tập đang active:
npm run transcribe
```

## 4. Quy trình 3 bước làm tập mới với AI Director

Xem chi tiết luật đạo diễn tại [`.agent/rules/video-director.md`](.agent/rules/video-director.md):
1. Thả file giọng đọc `.mp3`/`.wav` vào thư mục Google Drive `02_Scripts_Voice/`.
2. Gửi kịch bản + mã tập + tên file giọng đọc cho AI: *"Tạo tập `ep01`, tách timestamp file `ep01.mp3` và dựng storyboard.json theo kịch bản sau..."*
3. Xem trước trên Remotion Studio (`npm run dev`), hài lòng thì chạy `npm run export:all -- ep01` để lấy cả bản YouTube 16:9 và TikTok 9:16 trong `03_Exports/`.
