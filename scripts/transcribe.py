#!/usr/bin/env python3
"""
Transcribe voiceover audio (.mp3/.wav/.m4a) from Google Drive (02_Scripts_Voice/)
into Remotion-compatible word-level captions at src/data/episodes/<episode-id>/captions.json.

Usage:
  .venv/bin/python scripts/transcribe.py                          # Active episode + newest audio
  .venv/bin/python scripts/transcribe.py ep01.mp3 -e ep01         # Specific file & episode
  .venv/bin/python scripts/transcribe.py /path/to/a.wav --episode ep02 --model small --lang vi
"""

import argparse
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
ACTIVE_EPISODE_FILE = PROJECT_ROOT / "src" / "data" / "active-episode.ts"
EPISODES_DIR = PROJECT_ROOT / "src" / "data" / "episodes"
DEFAULT_DRIVE_ROOT = (
    "/Users/duchuy/Library/CloudStorage/"
    "GoogleDrive-cobacgaigu0102@gmail.com/Drive của tôi/AI video_30tr"
)
AUDIO_EXTS = {".mp3", ".wav", ".m4a", ".flac", ".ogg", ".aac"}


def get_active_episode() -> str:
    if ACTIVE_EPISODE_FILE.exists():
        text = ACTIVE_EPISODE_FILE.read_text(encoding="utf-8")
        m = re.search(r'ACTIVE_EPISODE\s*=\s*["\']([^"\']+)["\']', text)
        if m:
            return m.group(1)
    return "demo"


def parse_env_drive_root() -> str:
    env_path = PROJECT_ROOT / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            if key.strip() == "DRIVE_ROOT":
                val = val.strip().strip('"').strip("'")
                if val:
                    return val
    return os.environ.get("DRIVE_ROOT", DEFAULT_DRIVE_ROOT)


def resolve_unicode_path(raw_path: str) -> Path:
    for variant in (
        raw_path,
        unicodedata.normalize("NFD", raw_path),
        unicodedata.normalize("NFC", raw_path),
    ):
        p = Path(variant)
        if p.exists():
            return p
    return Path(raw_path)


def find_audio_file(input_arg: str | None, voice_dir: Path) -> Path:
    if input_arg:
        direct = resolve_unicode_path(input_arg)
        if direct.is_file():
            return direct
        in_voice = resolve_unicode_path(str(voice_dir / input_arg))
        if in_voice.is_file():
            return in_voice
        raise FileNotFoundError(
            f"Không tìm thấy file audio '{input_arg}' (đã kiểm tra đường dẫn trực tiếp và {voice_dir})."
        )

    if not voice_dir.is_dir():
        raise FileNotFoundError(f"Không tìm thấy thư mục giọng đọc: {voice_dir}")

    candidates = [
        p for p in voice_dir.iterdir() if p.is_file() and p.suffix.lower() in AUDIO_EXTS
    ]
    if not candidates:
        raise FileNotFoundError(
            f"Chưa có file audio (.mp3/.wav/.m4a) nào trong {voice_dir}."
        )
    candidates.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return candidates[0]


def main() -> None:
    default_episode = os.environ.get("EPISODE") or get_active_episode()

    parser = argparse.ArgumentParser(
        description="Tách timestamp từng từ từ file giọng đọc sang src/data/episodes/<episode>/captions.json."
    )
    parser.add_argument(
        "audio",
        nargs="?",
        default=None,
        help="Tên file trong 02_Scripts_Voice/ hoặc đường dẫn đầy đủ. Bỏ trống để lấy file mới nhất.",
    )
    parser.add_argument(
        "-e",
        "--episode",
        default=default_episode,
        help=f"Mã tập đích trong src/data/episodes/ (mặc định: tập hiện hành '{default_episode}').",
    )
    parser.add_argument(
        "--model",
        default="small",
        help="Model faster-whisper: tiny, base, small (khuyên dùng), medium, large-v3 (mặc định: small).",
    )
    parser.add_argument(
        "--lang",
        default="vi",
        help="Mã ngôn ngữ (mặc định: vi). Truyền 'auto' để tự nhận diện.",
    )
    parser.add_argument(
        "--out",
        default=None,
        help="Đường dẫn file JSON đầu ra tùy chỉnh (mặc định: src/data/episodes/<episode>/captions.json).",
    )
    args = parser.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("[ERROR] Chưa cài faster-whisper trong môi trường Python hiện tại.")
        print("Hãy chạy 1 lần duy nhất:")
        print("  python3 -m venv .venv && .venv/bin/pip install -r requirements.txt")
        sys.exit(1)

    drive_root = resolve_unicode_path(parse_env_drive_root())
    voice_dir = drive_root / "02_Scripts_Voice"

    try:
        audio_path = find_audio_file(args.audio, voice_dir)
    except FileNotFoundError as exc:
        print(f"[ERROR] {exc}")
        sys.exit(1)

    out_path = (
        Path(args.out)
        if args.out
        else (EPISODES_DIR / args.episode / "captions.json")
    )

    print(f"[EPISODE] Tập đích: {args.episode}")
    print(f"[AUDIO] Đang xử lý: {audio_path}")
    print(f"[MODEL] faster-whisper '{args.model}' (Apple Silicon CPU / int8)...")

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        str(audio_path),
        language=None if args.lang == "auto" else args.lang,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 300},
    )

    captions = []
    segment_summaries = []

    for seg in segments:
        segment_summaries.append(
            f"  [{seg.start:6.2f}s -> {seg.end:6.2f}s] {seg.text.strip()}"
        )
        if not seg.words:
            continue
        for word in seg.words:
            raw_word = word.word.strip()
            if not raw_word:
                continue
            start_ms = int(round(word.start * 1000))
            end_ms = max(start_ms + 40, int(round(word.end * 1000)))
            timestamp_ms = int(round((start_ms + end_ms) / 2))
            formatted_text = raw_word if len(captions) == 0 else f" {raw_word}"
            captions.append(
                {
                    "text": formatted_text,
                    "startMs": start_ms,
                    "endMs": end_ms,
                    "timestampMs": timestamp_ms,
                    "confidence": round(float(word.probability), 4)
                    if word.probability is not None
                    else None,
                }
            )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(captions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    print(f"\n[OK] Đã xuất {len(captions)} từ -> {out_path}")
    print(f"[INFO] Ngôn ngữ: {info.language} | Thời lượng audio: {info.duration:.2f}s")
    print("\n--- TIMELINE TÓM TẮT (dùng để chia scene trong storyboard.json) ---")
    for line in segment_summaries:
        print(line)
    print(
        f'\n[TIP] Gán "voiceover": "drive_voice/{audio_path.name}" vào src/data/episodes/{args.episode}/storyboard.json!'
    )


if __name__ == "__main__":
    main()
