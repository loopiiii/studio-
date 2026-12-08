import fs from "node:fs";
import path from "node:path";
import { getDriveConfig } from "./drive-config.mjs";

const cfg = getDriveConfig();

if (!fs.existsSync(cfg.driveRoot)) {
  console.error(`[ERROR] Không tìm thấy thư mục Google Drive: ${cfg.driveRoot}`);
  console.error("Hãy kiểm tra Google Drive for Desktop đã mở chưa, hoặc cập nhật DRIVE_ROOT trong file .env.");
  process.exit(1);
}

const requiredDirs = [
  cfg.assetsDir,
  path.join(cfg.assetsDir, "characters"),
  path.join(cfg.assetsDir, "backgrounds"),
  path.join(cfg.assetsDir, "sfx"),
  path.join(cfg.assetsDir, "music"),
  path.join(cfg.assetsDir, "overlays"),
  cfg.voiceDir,
  cfg.exportsDir,
];

for (const dir of requiredDirs) {
  fs.mkdirSync(dir, { recursive: true });
}

fs.mkdirSync(cfg.publicDir, { recursive: true });

const symlinks = [
  { link: path.join(cfg.publicDir, "drive_assets"), target: cfg.assetsDir },
  { link: path.join(cfg.publicDir, "drive_voice"), target: cfg.voiceDir },
];

for (const { link, target } of symlinks) {
  try {
    const stat = fs.lstatSync(link);
    if (stat.isSymbolicLink() || stat.isFile()) {
      fs.unlinkSync(link);
    } else if (stat.isDirectory()) {
      fs.rmSync(link, { recursive: true, force: true });
    }
  } catch {
    // Link does not exist yet
  }
  fs.symlinkSync(target, link, "dir");
  console.log(`[LINKED] ${path.relative(process.cwd(), link)} -> ${target}`);
}

console.log("[OK] Google Drive folders & symlinks ready.");
