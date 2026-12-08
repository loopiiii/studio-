import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_EPISODE_FILE,
  EPISODES_DIR,
  getActiveSelection,
  getEpisodePaths,
  parseEpisodeAndLangFromArgs,
  SUPPORTED_LANGS,
} from "./drive-config.mjs";

function listEpisodeVariants() {
  if (!fs.existsSync(EPISODES_DIR)) return [];
  const entries = [];
  const dirs = fs
    .readdirSync(EPISODES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const epId of dirs) {
    const epDir = path.join(EPISODES_DIR, epId);
    const subDirs = fs
      .readdirSync(epDir, { withFileTypes: true })
      .filter(
        (d) =>
          d.isDirectory() &&
          fs.existsSync(path.join(epDir, d.name, "storyboard.json"))
      )
      .map((d) => d.name)
      .sort();

    if (subDirs.length > 0) {
      for (const lang of subDirs) {
        entries.push({ episodeId: epId, lang, label: `${epId}/${lang}` });
      }
    } else if (fs.existsSync(path.join(epDir, "storyboard.json"))) {
      entries.push({ episodeId: epId, lang: null, label: `${epId} (single-lang)` });
    }
  }
  return entries;
}

function writeActiveEpisodeFile(episodeId, lang, relImportDir) {
  const content = `import type { Caption } from "@remotion/captions";
import type { StoryboardData } from "../types/storyboard";
import storyboardRaw from "${relImportDir}/storyboard.json";
import captionsRaw from "${relImportDir}/captions.json";

export const ACTIVE_EPISODE = "${episodeId}";
export const ACTIVE_LANG = "${lang}";
export const activeStoryboard = storyboardRaw as StoryboardData;
export const activeCaptions = captionsRaw as Caption[];
`;
  fs.writeFileSync(ACTIVE_EPISODE_FILE, content, "utf8");
}

function scaffoldEpisodeVariant(episodeId, lang) {
  const ep = getEpisodePaths(episodeId, lang, { strictLang: true });
  fs.mkdirSync(ep.dir, { recursive: true });

  const isEn = lang === "en";
  if (!fs.existsSync(ep.storyboardPath)) {
    const starter = {
      meta: {
        projectName: episodeId,
        fps: 30,
        brandTag: isEn ? "@STICKMAN.GLOBAL" : "@STICKMAN.STUDIO",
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
          popup: isEn
            ? {
                badge: `${episodeId.toUpperCase()} · EN`,
                title: "New Global Episode Ready",
                subtitle: "Edit storyboard.json & captions.json to start!",
                icon: "sparkles",
                style: "speech-bubble",
                startSec: 0.15,
                accentColor: "#38bdf8",
              }
            : {
                badge: `${episodeId.toUpperCase()} · VI`,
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

  return ep;
}

function main() {
  const { episodeId: targetEp, lang: targetLangArg } =
    parseEpisodeAndLangFromArgs(process.argv.slice(2));
  const current = getActiveSelection();

  if (!targetEp) {
    const all = listEpisodeVariants();
    console.log(
      `Tập đang kích hoạt (Active): ${current.episodeId}/${current.lang}`
    );
    console.log("Danh sách tập trong src/data/episodes/:");
    for (const item of all) {
      const isCurrent =
        item.episodeId === current.episodeId &&
        (item.lang === current.lang || item.lang === null);
      console.log(`  ${isCurrent ? "*" : " "} ${item.label}`);
    }
    console.log("\nCách dùng:");
    console.log("  npm run episode -- ep01 en    # Tạo/chuyển sang tập ep01 bản tiếng Anh");
    console.log("  npm run episode -- ep01/vi    # Tạo/chuyển sang tập ep01 bản tiếng Việt");
    console.log("  npm run episode -- demo vi    # Quay lại tập demo tiếng Việt");
    return;
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(targetEp)) {
    console.error(
      `[ERROR] Mã tập "${targetEp}" không hợp lệ. Chỉ dùng chữ cái không dấu, số, '-' hoặc '_'.`
    );
    process.exit(1);
  }

  if (targetLangArg && !SUPPORTED_LANGS.has(targetLangArg)) {
    console.error(
      `[ERROR] Ngôn ngữ "${targetLangArg}" không hợp lệ. Chỉ hỗ trợ: vi, en`
    );
    process.exit(1);
  }

  // If lang was explicitly passed, use strictLang so creating ep01/en doesn't silently fall back to flat folder
  let ep = getEpisodePaths(targetEp, targetLangArg || undefined, {
    strictLang: Boolean(targetLangArg),
  });

  if (!fs.existsSync(ep.storyboardPath)) {
    ep = scaffoldEpisodeVariant(ep.episodeId, ep.lang);
    console.log(
      `[NEW] Đã tạo tập mới: src/data/episodes/${ep.episodeId}/${ep.lang}/`
    );
  }

  writeActiveEpisodeFile(ep.episodeId, ep.lang, ep.relImportDir);
  console.log(
    `[ACTIVE] Đã chuyển tập hiện hành sang: ${ep.episodeId}/${ep.lang}${
      ep.isLegacyFlat ? " (fallback đơn ngữ)" : ""
    }`
  );
  console.log(
    `  - Storyboard: ${path.relative(process.cwd(), ep.storyboardPath)}`
  );
  console.log(
    `  - Captions:   ${path.relative(process.cwd(), ep.captionsPath)}`
  );
}

main();
