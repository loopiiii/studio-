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

export function getActiveEpisode() {
  if (fs.existsSync(ACTIVE_EPISODE_FILE)) {
    const content = fs.readFileSync(ACTIVE_EPISODE_FILE, "utf8");
    const match = content.match(/ACTIVE_EPISODE\s*=\s*["']([^"']+)["']/);
    if (match?.[1]) return match[1];
  }
  return "demo";
}

export function getEpisodePaths(episodeId) {
  const id = episodeId || getActiveEpisode();
  const dir = path.join(EPISODES_DIR, id);
  return {
    episodeId: id,
    dir,
    storyboardPath: path.join(dir, "storyboard.json"),
    captionsPath: path.join(dir, "captions.json"),
  };
}

export function parseEpisodeFromArgs(argv = process.argv.slice(2)) {
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--episode" || token === "-e") {
      return argv[i + 1] || null;
    }
    if (token.startsWith("--episode=")) {
      return token.slice("--episode=".length) || null;
    }
  }
  return process.env.EPISODE || null;
}

export function getDriveConfig(episodeId) {
  const envVars = parseEnvFile(path.join(PROJECT_ROOT, ".env"));
  const rawRoot = process.env.DRIVE_ROOT || envVars.DRIVE_ROOT || DEFAULT_DRIVE_ROOT;
  const driveRoot = resolveUnicodePath(rawRoot);
  const episode = getEpisodePaths(episodeId);

  return {
    driveRoot,
    assetsDir: path.join(driveRoot, "01_Assets"),
    voiceDir: path.join(driveRoot, "02_Scripts_Voice"),
    exportsDir: path.join(driveRoot, "03_Exports"),
    tmpOutDir: path.join(PROJECT_ROOT, "tmp_out"),
    publicDir: path.join(PROJECT_ROOT, "public"),
    episodeId: episode.episodeId,
    episodeDir: episode.dir,
    storyboardPath: episode.storyboardPath,
    captionsPath: episode.captionsPath,
  };
}
