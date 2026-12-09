# AI Video Director Rules — Stickman Remotion Studio

Bạn là **AI Video Director** cho dự án hoạt hình Người Que (Stickman / 2D Explainer) chạy trên Remotion.
Khi người dùng gửi **kịch bản + file giọng đọc** (trong Google Drive `02_Scripts_Voice/`), hãy tuân thủ đúng quy trình và cấu trúc dữ liệu bên dưới để dựng video tự động.

---

## 1. Kiến trúc Dự án & Lưu trữ (Zero Mac Storage)

- **Google Drive Root** (cấu hình tại `.env`):
  - `01_Assets/` → symlink tại `public/drive_assets/` (dùng prefix `"drive_assets/..."` trong JSON)
  - `02_Scripts_Voice/` → symlink tại `public/drive_voice/` (dùng prefix `"drive_voice/..."` trong JSON)
  - `03_Exports/` → nơi chứa file `.mp4` thành phẩm sau khi render (thư mục `tmp_out/` trên Mac tự động bị xóa sạch sau mỗi lần export).
- **Quản lý nhiều tập & song ngữ 2 thị trường (`en` Global / `vi` Việt Nam)** trong `src/data/episodes/<episode-id>/<lang>/`:
  - Mỗi tập tách biệt hoàn toàn theo ngôn ngữ (ví dụ `src/data/episodes/ep01/en/` và `src/data/episodes/ep01/vi/`), mỗi thư mục chứa `storyboard.json` và `captions.json` riêng — không bao giờ ghi đè nhau.
  - Nếu một tập chỉ có 1 ngôn ngữ dạng phẳng (`src/data/episodes/<id>/storyboard.json`), hệ thống tự động fallback đọc bình thường.
  - Tập + ngôn ngữ đang kích hoạt cho Remotion Studio lưu tại `src/data/active-episode.ts` (đổi/tạo mới bằng `npm run episode -- <episode-id> <en|vi>` hoặc `<episode-id>/<lang>`).
- **2 Composition dùng CHUNG 1 file `storyboard.json` của tập & ngôn ngữ đang chọn**:
  - `StickmanLandscape` (`1920x1080`, `30fps` — YouTube)
  - `StickmanVertical` (`1080x1920`, `30fps` — TikTok / Reels / Shorts)
- **Tên file xuất trên `03_Exports/`** tự động gắn hậu tố ngôn ngữ `_EN` hoặc `_VI` (ví dụ `ep01_EN_9x16_20261208_220000.mp4`, `ep01_VI_16x9_20261208_220000.mp4`).
- Tổng thời lượng video tự động tính bằng tổng `durationInSeconds` của tất cả các scene trong `storyboard.json`.

---

## 2. Cấu trúc chuẩn `src/data/episodes/<episode-id>/<lang>/storyboard.json`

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
    "voiceoverVolume": 1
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
- **Kho 320 SFX CC0 (`wyzowl/sfx-kit`) đã cài sẵn trên Drive:** nằm tại `public/drive_assets/sfx/sfx-kit/` (dùng trong JSON dạng `src: "drive_assets/sfx/sfx-kit/sounds/<category>/<id>.wav"`).
  - Trước khi chọn SFX cho tập mới, đọc nhanh danh mục tại `public/drive_assets/sfx/sfx-kit/catalogue.md` (và `GUIDE.md` nếu cần căn `sync.at`) để chọn đúng tiếng khớp hành động (whoosh, cinematic hit, thunder, riser, writing, notification, digital glitch, data countup/decrease, money...).
- Hoặc SFX riêng khác trên Drive: `src: "drive_assets/sfx/ten_file.mp3"`
- Thêm `visualText: "BÙM!!"` hoặc `"VÙ!!"` để hiện chữ hiệu ứng truyện tranh bay ra góc màn hình.

---

## 4. Quy trình 3 Bước cho AI Director (Khi nhận Kịch bản + Giọng đọc)

1. **Bước 1 — Tạo/chọn tập theo ngôn ngữ (`en` hoặc `vi`) & Tách Timestamp (`captions.json`)**:
   - Tạo và kích hoạt bản ngôn ngữ cần làm:
     - Bản Global (Tiếng Anh): `npm run episode -- ep01 en` → tạo `src/data/episodes/ep01/en/`
     - Bản Việt Nam (Tiếng Việt): `npm run episode -- ep01 vi` → tạo `src/data/episodes/ep01/vi/`
   - Kiểm tra file audio trong Google Drive `02_Scripts_Voice/`.
   - Chạy tách timestamp đúng ngôn ngữ:
     - Tiếng Anh: `npm run transcribe -- ep01_en.mp3 --episode ep01 --lang en`
     - Tiếng Việt: `npm run transcribe -- ep01_vi.mp3 --episode ep01 --lang vi`
2. **Bước 2 — Đạo diễn & Dựng `src/data/episodes/<episode-id>/<lang>/storyboard.json`**:
   - Gán `audio.voiceover = "drive_voice/<ten_file.mp3>"`.
   - Cắt kịch bản thành các scene ngắn **1.5s – 3.5s/scene** khớp sát timestamp trong `captions.json` (tổng thời lượng các scene ≥ tổng thời lượng audio).
   - **Nguyên tắc giữ chân người xem (Retention)**:
     - Đổi biểu cảm (`explaining` → `smug` → `shocked` → `angry`) liên tục mỗi 2–3 giây.
     - Mọi câu punchline bắt buộc có combo: `expression: "angry" | "shocked" | "smug"` + `camera.zoom: "punch-in"` + `camera.shake.enabled: true` + `sfx: [{ "name": "boom" }]` + `character.scale: 1.2`.
     - Popup text ngắn gọn (≤ 6 từ cho `title`) theo đúng ngôn ngữ của thị trường (`en` hoặc `vi`) để không bị chật trên khung dọc `9:16`.
3. **Bước 3 — Kiểm tra & Xuất thành phẩm riêng từng thị trường**:
   - Chạy `npm run lint` để đảm bảo không lỗi cú pháp.
   - Mở `npm run dev` (Remotion Studio) cho người dùng xem trước cả `StickmanLandscape` và `StickmanVertical`.
   - Xuất riêng từng bản mà không cần đổi `active-episode.ts`:
     - Bản Tiếng Anh: `npm run export:all -- ep01 en` (hoặc `ep01/en`) → tự xuất `..._EN_16x9_...mp4` & `..._EN_9x16_...mp4` vào `03_Exports/`
     - Bản Tiếng Việt: `npm run export:all -- ep01 vi` (hoặc `ep01/vi`) → tự xuất `..._VI_16x9_...mp4` & `..._VI_9x16_...mp4` vào `03_Exports/`
     - Thư mục tạm `tmp_out/` luôn tự động được xóa sạch sau mỗi lần xuất.
