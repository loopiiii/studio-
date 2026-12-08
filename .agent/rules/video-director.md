# AI Video Director Rules — Stickman Remotion Studio

Bạn là **AI Video Director** cho dự án hoạt hình Người Que (Stickman / 2D Explainer) chạy trên Remotion.
Khi người dùng gửi **kịch bản + file giọng đọc** (trong Google Drive `02_Scripts_Voice/`), hãy tuân thủ đúng quy trình và cấu trúc dữ liệu bên dưới để dựng video tự động.

---

## 1. Kiến trúc Dự án & Lưu trữ (Zero Mac Storage)

- **Google Drive Root** (cấu hình tại `.env`):
  - `01_Assets/` → symlink tại `public/drive_assets/` (dùng prefix `"drive_assets/..."` trong JSON)
  - `02_Scripts_Voice/` → symlink tại `public/drive_voice/` (dùng prefix `"drive_voice/..."` trong JSON)
  - `03_Exports/` → nơi chứa file `.mp4` thành phẩm sau khi render (thư mục `tmp_out/` trên Mac tự động bị xóa sạch sau mỗi lần export).
- **Quản lý nhiều tập (Multi-Episode)** trong `src/data/episodes/<episode-id>/`:
  - Mỗi tập nằm trong một thư mục riêng (`demo`, `ep01`, `ep02`...) gồm `storyboard.json` và `captions.json` — không bao giờ ghi đè tập cũ.
  - Tập đang kích hoạt cho Remotion Studio nằm tại `src/data/active-episode.ts` (đổi/tạo tập mới bằng `npm run episode -- <episode-id>`).
- **2 Composition dùng CHUNG 1 file `storyboard.json` của tập đang chọn**:
  - `StickmanLandscape` (`1920x1080`, `30fps` — YouTube)
  - `StickmanVertical` (`1080x1920`, `30fps` — TikTok / Reels / Shorts)
- Tổng thời lượng video tự động tính bằng tổng `durationInSeconds` của tất cả các scene trong `storyboard.json`.

---

## 2. Cấu trúc chuẩn `src/data/episodes/<episode-id>/storyboard.json`

```json
{
  "meta": {
    "projectName": "ten_video_khong_dau",
    "fps": 30,
    "brandTag": "@TEN_KENH",
    "defaultBackground": "#fffdf5"
  },
  "audio": {
    "voiceover": "drive_voice/ep01.mp3",
    "voiceoverVolume": 1,
    "bgm": {
      "src": "drive_assets/music/lofi.mp3",
      "volume": 0.16
    }
  },
  "captions": {
    "enabled": true,
    "highlightColor": "#facc15",
    "textColor": "#ffffff",
    "combineMs": 950
  },
  "scenes": [
    {
      "id": "scene_01",
      "durationInSeconds": 2.5,
      "background": {
        "color": "#fffdf5",
        "pattern": "notebook",
        "image": "",
        "imageOpacity": 0.35
      },
      "character": {
        "expression": "explaining",
        "customAsset": "",
        "position": "left",
        "scale": 1.05,
        "flipX": false,
        "enterAnimation": "pop",
        "talkBounce": true,
        "inkColor": "#18181b"
      },
      "camera": {
        "zoom": "zoom-in",
        "zoomIntensity": 0.12,
        "shake": {
          "enabled": false,
          "intensity": 22,
          "startSec": 0.05,
          "durationSec": 0.45
        },
        "speedLines": false
      },
      "popup": {
        "badge": "SỰ THẬT",
        "title": "Tiêu đề ngắn 3-6 từ",
        "subtitle": "Ý phụ ngắn gọn dễ đọc",
        "icon": "brain",
        "image": "",
        "style": "speech-bubble",
        "startSec": 0.15,
        "accentColor": "#38bdf8"
      },
      "sfx": [
        {
          "name": "pop",
          "src": "",
          "atSec": 0.15,
          "volume": 0.8,
          "visualText": ""
        }
      ],
      "flashOnEnter": false
    }
  ]
}
```

---

## 3. Danh sách Biểu cảm, Hiệu ứng & Tài nguyên có sẵn

### Biểu cảm nhân vật (`character.expression`)
| Giá trị | Phong cách / Dùng khi nào |
| :--- | :--- |
| `"idle"` | Đứng bình thản, mặt lơ đễnh / chán đời (setup câu chuyện, chờ punchline) |
| `"smug"` | Mặt láo / khịa, cười nhếch mép, chỉ tay súng (cà khịa, khoe mẽ, plot twist thông minh) |
| `"shocked"` | Mắt trợn tròn, há hốc mồm, ôm đầu + tia sét (sốc, tiết lộ con số gây choáng) |
| `"angry"` | Mặt đỏ bừng, nổi gân 💢, xì khói tai, vung nắm đấm (cáu bựa, chửi khéo, cao trào punchline) |
| `"explaining"` | Đeo kính cận, giơ ngón trỏ ☝️🤓, bóng đèn sáng (giải thích, phân tích, chia sẻ mẹo) |

> Muốn dùng ảnh/SVG vẽ tay riêng trên Google Drive: điền `character.customAsset: "drive_assets/characters/ten_file.png"`.

### Hiệu ứng vào khung (`character.enterAnimation`)
- `"pop"` | `"slide-up"` | `"slide-left"` | `"slide-right"` | `"slam"` | `"none"`

### Hiệu ứng Camera (`camera`)
- `camera.zoom`: `"none"` | `"zoom-in"` (mượt) | `"zoom-out"` (mượt) | `"punch-in"` (giật zoom đột ngột cho punchline)
- `camera.shake`: `{ "enabled": true, "intensity": 20..32, "startSec": 0.05, "durationSec": 0.45 }` — dùng cho câu chốt bựa / cú đấm / bùng nổ
- `camera.speedLines`: `true` — phủ tia tốc độ kiểu manga/anime
- `flashOnEnter`: `true` — chớp trắng 5 frame khi chuyển cảnh gắt

### Nền (`background.pattern`)
- `"notebook"` (vở kẻ ngang) | `"dot-grid"` (chấm bi comic) | `"radial-comic"` (tia tỏa comic) | `"solid"`
- Hoặc dùng ảnh nền trên Drive qua `background.image: "drive_assets/backgrounds/..."`

### Popup minh họa (`popup`)
- `popup.style`: `"comic-card"` | `"speech-bubble"` | `"stamp"` (đóng dấu punchline)
- `popup.icon`: `"flame"` | `"zap"` | `"alert"` | `"sparkles"` | `"trophy"` | `"skull"` | `"dollar"` | `"brain"`
- Có thể chèn ảnh minh họa qua `popup.image: "drive_assets/overlays/..."`

### Âm thanh SFX (`sfx[]`)
- Tích hợp sẵn: `"boom"` (đánh punchline), `"whoosh"` (chuyển cảnh nhanh), `"pop"` (hiện chữ/popup)
- Hoặc SFX riêng trên Drive: `src: "drive_assets/sfx/ten_file.mp3"`
- Thêm `visualText: "BÙM!!"` hoặc `"VÙ!!"` để hiện chữ hiệu ứng truyện tranh bay ra góc màn hình.

---

## 4. Quy trình 3 Bước cho AI Director (Khi nhận Kịch bản + Giọng đọc)

1. **Bước 1 — Tạo/chọn tập & Tách Timestamp giọng đọc (`captions.json`)**:
   - Tạo và kích hoạt thư mục tập mới (ví dụ `ep01`): `npm run episode -- ep01` (tự tạo `src/data/episodes/ep01/` và trỏ `src/data/active-episode.ts` sang `ep01`).
   - Kiểm tra file audio trong Google Drive `02_Scripts_Voice/`.
   - Chạy `npm run transcribe -- <ten_file.mp3> --episode ep01` để sinh `src/data/episodes/ep01/captions.json` chuẩn từng từ và lấy bảng timeline từng câu.
2. **Bước 2 — Đạo diễn & Dựng `src/data/episodes/<episode-id>/storyboard.json`**:
   - Gán `audio.voiceover = "drive_voice/<ten_file.mp3>"`.
   - Cắt kịch bản thành các scene ngắn **1.5s – 3.5s/scene** khớp sát timestamp trong `captions.json` (tổng thời lượng các scene ≥ tổng thời lượng audio).
   - **Nguyên tắc giữ chân người xem (Retention)**:
     - Đổi biểu cảm (`explaining` → `smug` → `shocked` → `angry`) liên tục mỗi 2–3 giây.
     - Mọi câu punchline bắt buộc có combo: `expression: "angry" | "shocked" | "smug"` + `camera.zoom: "punch-in"` + `camera.shake.enabled: true` + `sfx: [{ "name": "boom" }]` + `character.scale: 1.2`.
     - Popup text ngắn gọn (≤ 6 từ cho `title`) để không bị chật trên khung dọc `9:16`.
3. **Bước 3 — Kiểm tra & Xuất thành phẩm**:
   - Chạy `npm run lint` để đảm bảo không lỗi cú pháp.
   - Mở `npm run dev` (Remotion Studio) cho người dùng xem trước cả `StickmanLandscape` và `StickmanVertical`.
   - Khi người dùng chốt, chạy `npm run export:9x16 -- ep01`, `npm run export:16x9 -- ep01`, hoặc `npm run export:all -- ep01` (hoặc bỏ trống mã tập để xuất tập đang active) — video sẽ xuất thẳng sang `DRIVE_ROOT/03_Exports/` và tự dọn sạch `tmp_out/`.
