import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = path.resolve(__dirname, "..");

const DEFAULT_DRIVE_ROOT =
  "/Users/duchuy/Library/CloudStorage/GoogleDrive-cobacgaigu0102@gmail.com/Drive của tôi/AI video_30tr";

export const EPISODES_DIR = path.join(PROJECT_ROOT, "src", "data", "episodes");
export const ACTIVE_EPISODE_FILE = path.join(
  PROJECT_ROOT,
  "src",
  "data",
  "active-episode.ts"
);
export const SUPPORTED_LANGS = new Set(["vi", "en"]);

function parseEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const result = {};
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

/**
 * Resolves Unicode NFC/NFD differences on macOS APFS/CloudStorage paths
 * (e.g. "Drive của tôi" in NFC vs NFD).
 */
export function resolveUnicodePath(targetPath) {
  if (fs.existsSync(targetPath)) return targetPath;
  const nfd = targetPath.normalize("NFD");
  if (fs.existsSync(nfd)) return nfd;
  const nfc = targetPath.normalize("NFC");
  if (fs.existsSync(nfc)) return nfc;
  return targetPath;
}

export function getActiveSelection() {
  let episodeId = "demo";
  let lang = "vi";
  if (fs.existsSync(ACTIVE_EPISODE_FILE)) {
    const content = fs.readFileSync(ACTIVE_EPISODE_FILE, "utf8");
    const epMatch = content.match(/ACTIVE_EPISODE\s*=\s*["']([^"']+)["']/);
    const langMatch = content.match(/ACTIVE_LANG\s*=\s*["']([^"']+)["']/);
    if (epMatch?.[1]) episodeId = epMatch[1];
    if (langMatch?.[1]) lang = langMatch[1].toLowerCase();
  }
  return { episodeId, lang };
}

export function getActiveEpisode() {
  return getActiveSelection().episodeId;
}

export function getActiveLang() {
  return getActiveSelection().lang;
}

/**
 * Resolves paths for an episode + language:
 * 1. Primary:  src/data/episodes/<episodeId>/<lang>/storyboard.json
 * 2. Fallback: src/data/episodes/<episodeId>/storyboard.json (single-language episode)
 * 3. Fallback: if only one language subfolder exists inside <episodeId>/, use it when lang was not explicitly passed
 */
export function getEpisodePaths(episodeId, lang, { strictLang = false } = {}) {
  const active = getActiveSelection();
  const id = episodeId || active.episodeId;
  const resolvedLang = (lang || active.lang || "vi").toLowerCase();

  const epRoot = path.join(EPISODES_DIR, id);
  const langDir = path.join(epRoot, resolvedLang);
  const langStoryboard = path.join(langDir, "storyboard.json");
  const flatStoryboard = path.join(epRoot, "storyboard.json");

  if (fs.existsSync(langStoryboard)) {
    return {
      episodeId: id,
      lang: resolvedLang,
      dir: langDir,
      relImportDir: `./episodes/${id}/${resolvedLang}`,
      storyboardPath: langStoryboard,
      captionsPath: path.join(langDir, "captions.json"),
      isLegacyFlat: false,
    };
  }

  // Fallback 1: legacy single-language episode without <lang>/ subfolder
  if (!strictLang && fs.existsSync(flatStoryboard)) {
    return {
      episodeId: id,
      lang: resolvedLang,
      dir: epRoot,
      relImportDir: `./episodes/${id}`,
      storyboardPath: flatStoryboard,
      captionsPath: path.join(epRoot, "captions.json"),
      isLegacyFlat: true,
    };
  }

  // Fallback 2: auto-pick the only available language folder if lang wasn't explicitly requested
  if (!strictLang && !lang && fs.existsSync(epRoot)) {
    const subLangs = fs
      .readdirSync(epRoot, { withFileTypes: true })
      .filter(
        (d) =>
          d.isDirectory() &&
          fs.existsSync(path.join(epRoot, d.name, "storyboard.json"))
      )
      .map((d) => d.name);
    if (subLangs.length === 1) {
      const onlyLang = subLangs[0];
      const onlyDir = path.join(epRoot, onlyLang);
      return {
        episodeId: id,
        lang: onlyLang,
        dir: onlyDir,
        relImportDir: `./episodes/${id}/${onlyLang}`,
        storyboardPath: path.join(onlyDir, "storyboard.json"),
        captionsPath: path.join(onlyDir, "captions.json"),
        isLegacyFlat: false,
      };
    }
  }

  // Default target (for newly scaffolded bilingual episodes)
  return {
    episodeId: id,
    lang: resolvedLang,
    dir: langDir,
    relImportDir: `./episodes/${id}/${resolvedLang}`,
    storyboardPath: langStoryboard,
    captionsPath: path.join(langDir, "captions.json"),
    isLegacyFlat: false,
  };
}

/**
 * Parses episode & lang from CLI args and env vars:
 * - Supports `--episode ep01 --lang en`, `-e ep01 -l en`
 * - Supports shorthand `ep01/en` or positional `ep01 en`
 * - Supports env vars `EPISODE` and `VIDEO_LANG` (or `EP_LANG`)
 */
export function parseEpisodeAndLangFromArgs(argv = process.argv.slice(2)) {
  let episodeId = null;
  let lang = null;
  const positionals = [];

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--episode" || token === "-e") {
      episodeId = argv[++i] || null;
    } else if (token.startsWith("--episode=")) {
      episodeId = token.slice("--episode=".length) || null;
    } else if (token === "--lang" || token === "-l") {
      lang = argv[++i] || null;
    } else if (token.startsWith("--lang=")) {
      lang = token.slice("--lang=".length) || null;
    } else if (!token.startsWith("-")) {
      positionals.push(token);
    }
  }

  if (!episodeId && positionals[0]) {
    episodeId = positionals[0];
  }
  if (!lang && positionals[1]) {
    lang = positionals[1];
  }

  // Support shorthand "ep01/en"
  if (episodeId && episodeId.includes("/")) {
    const [epPart, langPart] = episodeId.split("/");
    episodeId = epPart || null;
    if (!lang && langPart) lang = langPart;
  }

  episodeId = episodeId || process.env.EPISODE || null;
  lang = (lang || process.env.VIDEO_LANG || process.env.EP_LANG || "")
    .trim()
    .toLowerCase() || null;

  return { episodeId, lang };
}

export function getDriveConfig(episodeId, lang) {
  const envVars = parseEnvFile(path.join(PROJECT_ROOT, ".env"));
  const rawRoot =
    process.env.DRIVE_ROOT || envVars.DRIVE_ROOT || DEFAULT_DRIVE_ROOT;
  const driveRoot = resolveUnicodePath(rawRoot);
  const episode = getEpisodePaths(episodeId, lang);

  return {
    driveRoot,
    assetsDir: path.join(driveRoot, "01_Assets"),
    voiceDir: path.join(driveRoot, "02_Scripts_Voice"),
    exportsDir: path.join(driveRoot, "03_Exports"),
    tmpOutDir: path.join(PROJECT_ROOT, "tmp_out"),
    publicDir: path.join(PROJECT_ROOT, "public"),
    episodeId: episode.episodeId,
    lang: episode.lang,
    episodeDir: episode.dir,
    storyboardPath: episode.storyboardPath,
    captionsPath: episode.captionsPath,
    isLegacyFlat: episode.isLegacyFlat,
  };
}
