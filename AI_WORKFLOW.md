# Stickman Remotion Studio — Hướng dẫn Nhanh (AI Workflow)

Hệ thống dựng video hoạt hình Người Que (Stickman) / 2D Explainer dùng Remotion trên macOS Apple Silicon, hỗ trợ **song ngữ 2 thị trường (`en` Global & `vi` Việt Nam)** theo từng tập (`src/data/episodes/<episode-id>/<lang>/`) và kết nối trực tiếp Google Drive Stream để **không tốn dung lượng ổ cứng máy Mac**.

## 1. Cấu trúc Google Drive & Dữ liệu đa tập song ngữ

- **Google Drive** (cấu hình tại `.env`):
  - `DRIVE_ROOT/01_Assets/` ↔ `public/drive_assets/` (nhân vật vẽ thêm, background, SFX, nhạc nền, hình minh họa)
  - `DRIVE_ROOT/02_Scripts_Voice/` ↔ `public/drive_voice/` (kịch bản & file giọng đọc `.mp3/.wav`)
  - `DRIVE_ROOT/03_Exports/` ← video `.mp4` thành phẩm tự động gắn hậu tố `_EN` hoặc `_VI` kèm timestamp
- **Dữ liệu từng tập** trong repo:
  - `src/data/episodes/<episode-id>/en/{storyboard.json, captions.json}` (bản Global tiếng Anh)
  - `src/data/episodes/<episode-id>/vi/{storyboard.json, captions.json}` (bản Việt Nam)
  - *(Tự động fallback nếu tập chỉ có 1 ngôn ngữ dạng phẳng `src/data/episodes/<episode-id>/storyboard.json`)*
  - `src/data/active-episode.ts` — trỏ tập & ngôn ngữ hiện hành cho Remotion Studio.

## 2. Các lệnh `npm` thường dùng

| Lệnh | Chức năng |
| :--- | :--- |
| `npm run episode` | Xem danh sách các tập/ngôn ngữ và bản đang kích hoạt |
| `npm run episode -- ep01 en` | Tạo mới (nếu chưa có) và chuyển Studio sang `ep01/en` |
| `npm run episode -- ep01 vi` | Tạo mới (nếu chưa có) và chuyển Studio sang `ep01/vi` |
| `npm run dev` | Mở Remotion Studio xem trước tập/ngôn ngữ đang kích hoạt |
| `npm run transcribe -- ep01_en.mp3 -e ep01 -l en` | Tách timestamp tiếng Anh sang `src/data/episodes/ep01/en/captions.json` |
| `npm run transcribe -- ep01_vi.mp3 -e ep01 -l vi` | Tách timestamp tiếng Việt sang `src/data/episodes/ep01/vi/captions.json` |
| `npm run export:9x16 -- ep01 en` | Render 9:16 bản EN → `03_Exports/<slug>_EN_9x16_<time>.mp4` → xóa `tmp_out/` |
| `npm run export:16x9 -- ep01 vi` | Render 16:9 bản VI → `03_Exports/<slug>_VI_16x9_<time>.mp4` → xóa `tmp_out/` |
| `npm run export:all -- ep01 en` | Render cả 16:9 & 9:16 bản EN cùng lúc → đẩy lên Drive → xóa `tmp_out/` |
| `npm run link-drive` | Tạo lại symlink tới Google Drive nếu đổi máy hoặc đổi `DRIVE_ROOT` |
| `npm run sync-assets -- ep01 en` | *(Dự phòng)* Copy đúng các asset được dùng trong tập/ngôn ngữ chỉ định |
| `npm run lint` | Kiểm tra lỗi TypeScript & ESLint trước khi render |

> Mẹo: Hỗ trợ viết gọn `ep01/en` (ví dụ `npm run export:9x16 -- ep01/en`) hoặc truyền biến môi trường `EPISODE=ep01 VIDEO_LANG=en npm run export:all`.

## 3. Cài môi trường Python gọn nhẹ cho `transcribe.py` (chạy 1 lần)

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## 4. Quy trình 3 bước làm tập song ngữ với AI Director

Xem chi tiết luật đạo diễn tại [`.agent/rules/video-director.md`](.agent/rules/video-director.md):
1. Thả file giọng đọc tiếng Anh (`ep01_en.mp3`) và/hoặc tiếng Việt (`ep01_vi.mp3`) vào `02_Scripts_Voice/` trên Google Drive.
2. Nhắn AI dựng từng bản (hoặc cả hai): *"Tạo tập `ep01` bản `en` từ file `ep01_en.mp3` theo kịch bản..."*
3. Xem trước trên Remotion Studio (`npm run dev`), rồi chạy `npm run export:all -- ep01 en` và `npm run export:all -- ep01 vi` để xuất riêng 2 bản `_EN` và `_VI` lên `03_Exports/`.
