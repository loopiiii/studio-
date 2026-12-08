import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  getDriveConfig,
  parseEpisodeFromArgs,
  PROJECT_ROOT,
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

  // Optional episode selector: `npm run export:9x16 -- ep01`, `--episode ep01`, or `EPISODE=ep01`
  const restArgs = process.argv.slice(3);
  const positionalEpisode = restArgs.find((a) => !a.startsWith("-"));
  const requestedEpisode =
    parseEpisodeFromArgs(restArgs) || positionalEpisode || undefined;

  const cfg = getDriveConfig(requestedEpisode);
  if (!fs.existsSync(cfg.driveRoot)) {
    console.error(`[ERROR] Không tìm thấy thư mục Google Drive: ${cfg.driveRoot}`);
    process.exit(1);
  }
  if (!fs.existsSync(cfg.storyboardPath)) {
    console.error(
      `[ERROR] Không tìm thấy tập "${cfg.episodeId}" tại ${cfg.storyboardPath}`
    );
    process.exit(1);
  }

  fs.mkdirSync(cfg.exportsDir, { recursive: true });
  fs.mkdirSync(cfg.tmpOutDir, { recursive: true });

  const storyboard = JSON.parse(fs.readFileSync(cfg.storyboardPath, "utf8"));
  const captions = fs.existsSync(cfg.captionsPath)
    ? JSON.parse(fs.readFileSync(cfg.captionsPath, "utf8"))
    : [];

  const projectSlug = slugify(storyboard?.meta?.projectName || cfg.episodeId);
  const remotionBin = path.join(PROJECT_ROOT, "node_modules", ".bin", "remotion");
  const timestamp = getTimestamp();
  const exportedFiles = [];

  // Pass episode data via temporary props JSON so any episode can be rendered
  // directly without modifying src/data/active-episode.ts
  const propsFilePath = path.join(cfg.tmpOutDir, `props_${cfg.episodeId}.json`);
  fs.writeFileSync(
    propsFilePath,
    JSON.stringify({ storyboard, captions }),
    "utf8"
  );

  try {
    console.log(`[EPISODE] Đang xuất tập: ${cfg.episodeId}`);
    for (const mode of modes) {
      const { compositionId, suffix } = TARGETS[mode];
      const fileName = `${projectSlug}_${suffix}_${timestamp}.mp4`;
      const tmpFilePath = path.join(cfg.tmpOutDir, fileName);
      const finalDrivePath = path.join(cfg.exportsDir, fileName);

      console.log(
        `\n[RENDER] Đang render ${compositionId} (${suffix}) -> tmp_out/${fileName}`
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

  console.log(`\n=== EXPORT HOÀN TẤT (Tập: ${cfg.episodeId}) ===`);
  for (const item of exportedFiles) {
    console.log(`- ${item.compositionId}: ${item.path} (${item.size})`);
  }
}

main();
