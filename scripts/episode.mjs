import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_EPISODE_FILE,
  EPISODES_DIR,
  getActiveEpisode,
  getEpisodePaths,
} from "./drive-config.mjs";

function listEpisodes() {
  if (!fs.existsSync(EPISODES_DIR)) return [];
  return fs
    .readdirSync(EPISODES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

function writeActiveEpisodeFile(episodeId) {
  const content = `import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "./episodes/${episodeId}/storyboard.json";
import captionsRaw from "./episodes/${episodeId}/captions.json";

export const ACTIVE_EPISODE = "${episodeId}";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
`;
  fs.writeFileSync(ACTIVE_EPISODE_FILE, content, "utf8");
}

function scaffoldEpisode(episodeId) {
  const ep = getEpisodePaths(episodeId);
  fs.mkdirSync(ep.dir, { recursive: true });

  if (!fs.existsSync(ep.storyboardPath)) {
    const starter = {
      meta: {
        projectName: episodeId,
        fps: 30,
        brandTag: "@STICKMAN.STUDIO",
        defaultBackground: "#fffdf5",
      },
      audio: {
        voiceover: "",
        voiceoverVolume: 1,
      },
      captions: {
        enabled: true,
        highlightColor: "#facc15",
        textColor: "#ffffff",
        combineMs: 950,
      },
      scenes: [
        {
          id: "scene_01",
          durationInSeconds: 3,
          background: {
            color: "#fffdf5",
            pattern: "notebook",
          },
          character: {
            expression: "explaining",
            position: "left",
            scale: 1.05,
            enterAnimation: "pop",
            talkBounce: true,
          },
          camera: {
            zoom: "zoom-in",
            zoomIntensity: 0.1,
          },
          popup: {
            badge: episodeId.toUpperCase(),
            title: "Tập mới đã sẵn sàng",
            subtitle: "Sửa storyboard.json & captions.json để bắt đầu!",
            icon: "sparkles",
            style: "speech-bubble",
            startSec: 0.15,
            accentColor: "#38bdf8",
          },
          sfx: [{ name: "pop", atSec: 0.15, volume: 0.8 }],
        },
      ],
    };
    fs.writeFileSync(
      ep.storyboardPath,
      JSON.stringify(starter, null, 2) + "\n",
      "utf8"
    );
  }

  if (!fs.existsSync(ep.captionsPath)) {
    fs.writeFileSync(ep.captionsPath, "[]\n", "utf8");
  }
}

function main() {
  const targetId = process.argv[2]?.trim();
  const current = getActiveEpisode();

  if (!targetId) {
    const all = listEpisodes();
    console.log(`Tập đang kích hoạt (Active): ${current}`);
    console.log("Danh sách tập trong src/data/episodes/:");
    for (const id of all) {
      const marker = id === current ? "*" : " ";
      console.log(`  ${marker} ${id}`);
    }
    console.log("\nCách dùng:");
    console.log("  npm run episode -- ep01   # Chuyển sang (hoặc tạo mới) tập ep01");
    console.log("  npm run episode -- demo   # Quay lại tập demo");
    return;
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(targetId)) {
    console.error(
      `[ERROR] Mã tập "${targetId}" không hợp lệ. Chỉ dùng chữ cái không dấu, số, '-' hoặc '_'.`
    );
    process.exit(1);
  }

  const ep = getEpisodePaths(targetId);
  const existed = fs.existsSync(ep.storyboardPath);
  if (!existed) {
    scaffoldEpisode(targetId);
    console.log(`[NEW] Đã tạo tập mới: src/data/episodes/${targetId}/`);
  }

  writeActiveEpisodeFile(targetId);
  console.log(`[ACTIVE] Đã chuyển tập hiện hành sang: ${targetId}`);
  console.log(`  - Storyboard: ${path.relative(process.cwd(), ep.storyboardPath)}`);
  console.log(`  - Captions:   ${path.relative(process.cwd(), ep.captionsPath)}`);
}

main();
