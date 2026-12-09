import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  getDriveConfig,
  parseEpisodeAndLangFromArgs,
  PROJECT_ROOT,
  SUPPORTED_LANGS,
} from "./drive-config.mjs";

const TARGETS = {
  "16x9": { compositionId: "StickmanLandscape", suffix: "16x9" },
  "9x16": { compositionId: "StickmanVertical", suffix: "9x16" },
};

function getTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    "_",
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join("");
}

function slugify(input) {
  return (
    String(input || "stickman_video")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase()
      .slice(0, 48) || "stickman_video"
  );
}

/**
 * Safely moves a file across volumes (APFS -> Google Drive FileProvider)
 * where fs.renameSync throws EXDEV.
 */
function moveFileSafe(srcPath, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  try {
    fs.renameSync(srcPath, destPath);
  } catch (err) {
    if (err && err.code === "EXDEV") {
      fs.copyFileSync(srcPath, destPath);
      const srcSize = fs.statSync(srcPath).size;
      const destSize = fs.statSync(destPath).size;
      if (srcSize !== destSize) {
        throw new Error(`File size mismatch after copy (${srcSize} vs ${destSize})`);
      }
      fs.unlinkSync(srcPath);
    } else {
      throw err;
    }
  }
}

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function main() {
  const modeArg = process.argv[2] || "9x16";
  const modes = modeArg === "all" ? ["16x9", "9x16"] : [modeArg];

  for (const mode of modes) {
    if (!TARGETS[mode]) {
      console.error(
        `[ERROR] Mode không hợp lệ: "${mode}". Chỉ hỗ trợ: 16x9, 9x16, all`
      );
      process.exit(1);
    }
  }

  // Supports: `npm run export:9x16 -- ep01 en`, `ep01/en`, `--episode ep01 --lang en`, or `EPISODE=ep01 VIDEO_LANG=en`
  const { episodeId: requestedEpisode, lang: requestedLang } =
    parseEpisodeAndLangFromArgs(process.argv.slice(3));

  if (requestedLang && !SUPPORTED_LANGS.has(requestedLang)) {
    console.error(
      `[ERROR] Ngôn ngữ "${requestedLang}" không hợp lệ. Chỉ hỗ trợ: vi, en`
    );
    process.exit(1);
  }

  const cfg = getDriveConfig(requestedEpisode || undefined, requestedLang || undefined);
  if (!fs.existsSync(cfg.driveRoot)) {
    console.error(`[ERROR] Không tìm thấy thư mục Google Drive: ${cfg.driveRoot}`);
    process.exit(1);
  }
  if (!fs.existsSync(cfg.storyboardPath)) {
    console.error(
      `[ERROR] Không tìm thấy tập "${cfg.episodeId}/${cfg.lang}" tại ${cfg.storyboardPath}`
    );
    process.exit(1);
  }

  fs.mkdirSync(cfg.exportsDir, { recursive: true });
  fs.mkdirSync(cfg.tmpOutDir, { recursive: true });

  const storyboard = JSON.parse(fs.readFileSync(cfg.storyboardPath, "utf8"));
  const captions = fs.existsSync(cfg.captionsPath)
    ? JSON.parse(fs.readFileSync(cfg.captionsPath, "utf8"))
    : [];

  const rawSlug = slugify(storyboard?.meta?.projectName || cfg.episodeId);
  const langTag = (cfg.lang || "vi").toUpperCase();
  const baseSlug = rawSlug.toUpperCase().endsWith(`_${langTag}`)
    ? rawSlug.slice(0, -(langTag.length + 1))
    : rawSlug;

  const remotionBin = path.join(PROJECT_ROOT, "node_modules", ".bin", "remotion");
  const timestamp = getTimestamp();
  const exportedFiles = [];

  // Pass episode + language data via temporary props JSON without modifying active-episode.ts
  const propsFilePath = path.join(
    cfg.tmpOutDir,
    `props_${cfg.episodeId}_${cfg.lang}.json`
  );
  fs.writeFileSync(
    propsFilePath,
    JSON.stringify({ storyboard, captions }),
    "utf8"
  );

  try {
    console.log(
      `[EPISODE] Đang xuất tập: ${cfg.episodeId}/${cfg.lang}${
        cfg.isLegacyFlat ? " (fallback đơn ngữ)" : ""
      }`
    );
    for (const mode of modes) {
      const { compositionId, suffix } = TARGETS[mode];
      const fileName = `${baseSlug}_${langTag}_${suffix}_${timestamp}.mp4`;
      const tmpFilePath = path.join(cfg.tmpOutDir, fileName);
      const finalDrivePath = path.join(cfg.exportsDir, fileName);

      console.log(
        `\n[RENDER] Đang render ${compositionId} (${suffix}, ${langTag}) -> tmp_out/${fileName}`
      );
      const res = spawnSync(
        remotionBin,
        [
          "render",
          "src/index.ts",
          compositionId,
          tmpFilePath,
          `--props=${propsFilePath}`,
          "--codec=h264",
          "--audio-codec=aac",
          "--pixel-format=yuv420p",
        ],
        {
          cwd: PROJECT_ROOT,
          stdio: "inherit",
        }
      );

      if (res.status !== 0) {
        throw new Error(
          `Remotion render failed for ${compositionId} with exit code ${res.status}`
        );
      }

      const fileSize = fs.statSync(tmpFilePath).size;
      console.log(
        `[MOVE] Đang chuyển thành phẩm (${formatMB(fileSize)}) sang Google Drive...`
      );
      moveFileSafe(tmpFilePath, finalDrivePath);
      exportedFiles.push({
        compositionId,
        path: finalDrivePath,
        size: formatMB(fileSize),
      });
      console.log(`[OK] Đã lưu thành công: ${finalDrivePath}`);
    }
  } finally {
    if (fs.existsSync(cfg.tmpOutDir)) {
      fs.rmSync(cfg.tmpOutDir, { recursive: true, force: true });
      console.log("[CLEAN] Đã xóa sạch thư mục tạm tmp_out/ trên máy Mac.");
    }
    const syncedRoot = path.join(cfg.publicDir, "_synced_assets");
    if (fs.existsSync(syncedRoot)) {
      fs.rmSync(syncedRoot, { recursive: true, force: true });
      console.log("[CLEAN] Đã xóa sạch thư mục tạm public/_synced_assets/.");
    }
  }

  console.log(`\n=== EXPORT HOÀN TẤT (Tập: ${cfg.episodeId}/${cfg.lang}) ===`);
  for (const item of exportedFiles) {
    console.log(`- ${item.compositionId}: ${item.path} (${item.size})`);
  }
}

main();
