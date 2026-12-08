import fs from "node:fs";
import path from "node:path";
import {
  getDriveConfig,
  parseEpisodeAndLangFromArgs,
  resolveUnicodePath,
} from "./drive-config.mjs";

const { episodeId: requestedEpisode, lang: requestedLang } =
  parseEpisodeAndLangFromArgs(process.argv.slice(2));
const cfg = getDriveConfig(requestedEpisode || undefined, requestedLang || undefined);
const syncedRoot = path.join(cfg.publicDir, "_synced_assets");
const isClean = process.argv.includes("--clean");

function cleanSyncedAssets() {
  if (fs.existsSync(syncedRoot)) {
    fs.rmSync(syncedRoot, { recursive: true, force: true });
    console.log("[CLEAN] Đã xóa thư mục tạm public/_synced_assets.");
  } else {
    console.log("[CLEAN] Không có thư mục tạm public/_synced_assets để xóa.");
  }
}

function collectReferencedPaths(storyboard) {
  const refs = new Set();
  const maybeAdd = (val) => {
    if (typeof val === "string" && val.trim().length > 0 && !val.startsWith("http")) {
      refs.add(val.trim());
    }
  };

  maybeAdd(storyboard?.audio?.voiceover);
  maybeAdd(storyboard?.audio?.bgm?.src);

  for (const scene of storyboard?.scenes ?? []) {
    maybeAdd(scene?.background?.image);
    maybeAdd(scene?.background?.video);
    maybeAdd(scene?.character?.customAsset);
    maybeAdd(scene?.popup?.image);
    maybeAdd(scene?.popup?.video);
    for (const sfx of scene?.sfx ?? []) {
      maybeAdd(sfx?.src);
    }
  }
  return [...refs];
}

function resolveDriveSource(relPath) {
  if (relPath.startsWith("drive_assets/")) {
    return {
      src: resolveUnicodePath(
        path.join(cfg.assetsDir, relPath.slice("drive_assets/".length))
      ),
      rel: relPath,
    };
  }
  if (relPath.startsWith("drive_voice/")) {
    return {
      src: resolveUnicodePath(
        path.join(cfg.voiceDir, relPath.slice("drive_voice/".length))
      ),
      rel: relPath,
    };
  }
  return {
    src: resolveUnicodePath(path.join(cfg.assetsDir, relPath)),
    rel: path.join("drive_assets", relPath),
  };
}

if (isClean) {
  cleanSyncedAssets();
  process.exit(0);
}

if (!fs.existsSync(cfg.storyboardPath)) {
  console.error(
    `[ERROR] Không tìm thấy storyboard cho tập "${cfg.episodeId}/${cfg.lang}": ${cfg.storyboardPath}`
  );
  process.exit(1);
}

const storyboard = JSON.parse(fs.readFileSync(cfg.storyboardPath, "utf8"));
const refs = collectReferencedPaths(storyboard);

cleanSyncedAssets();

if (refs.length === 0) {
  console.log(
    `[SYNC] Tập "${cfg.episodeId}/${cfg.lang}" chỉ dùng SVG tích hợp, không cần copy asset nào từ Drive.`
  );
  process.exit(0);
}

let copied = 0;
let missing = 0;

for (const ref of refs) {
  const { src, rel } = resolveDriveSource(ref);
  if (!fs.existsSync(src)) {
    console.warn(`[WARN] Không tìm thấy asset trên Drive: ${src}`);
    missing += 1;
    continue;
  }
  const dest = path.join(syncedRoot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  copied += 1;
  console.log(`[SYNC] Copied -> public/_synced_assets/${rel}`);
}

console.log(
  `[DONE] Tập "${cfg.episodeId}/${cfg.lang}": Synced ${copied} file(s), missing ${missing} file(s).`
);
