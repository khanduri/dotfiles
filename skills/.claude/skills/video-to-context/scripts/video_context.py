#!/usr/bin/env python3
"""Turn a video into local context: details, a transcript and its frames, then delete the video.

Works on any link yt-dlp can read (YouTube, Vimeo, X, ...) or a local video file. Transcribes
on this machine with whisper-cli, saves one frame per scene change (full size, for reading
text on screen) plus 5x4 contact sheets, and deletes the downloaded video and audio.

Usage: video_context.py URL_OR_FILE [--out DIR] [--frames-from S] [--frames-to S] [--lang en]
Output: DIR/<date>-<id>/{meta.json, transcript.txt, frames/f_NNNN.jpg, sheet_NN.jpg}
        (DIR defaults to ./video-context)

Needs yt-dlp, ffmpeg and whisper-cli on the PATH; WHISPER_MODEL points at a ggml model.
When YouTube asks to "confirm you're not a bot", it retries with the browser's login
(VIDEO_CONTEXT_BROWSER, default chrome). Cookies go only to the video site, never to disk here.
"""

import argparse
import datetime
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

MODEL = os.environ.get(
    "WHISPER_MODEL", str(Path.home() / "Library/Application Support/whisper/ggml-large-v3-turbo-q5_0.bin")
)
BROWSER = os.environ.get("VIDEO_CONTEXT_BROWSER", "chrome")
BOT_CHECK = "not a bot"
SCENE_CHANGE = 0.25
KEEP = ("id", "title", "channel", "duration_string", "upload_date", "view_count", "description", "chapters")


def run(*cmd: str) -> str:
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def ytdlp(*args: str) -> str:
    """yt-dlp, retried with the browser's login when the site blocks this machine as a bot."""
    done = subprocess.run(["yt-dlp", *args], capture_output=True, text=True)
    if done.returncode and BOT_CHECK in done.stderr:
        done = subprocess.run(["yt-dlp", "--cookies-from-browser", BROWSER, *args], capture_output=True, text=True)
    if done.returncode:
        sys.exit(done.stderr.strip())
    return done.stdout


def fetch(source: str, folder: Path) -> tuple[dict, Path]:
    """Details and a local copy of the video. A local file is copied so the original is never deleted."""
    path = Path(source).expanduser()
    if path.is_file():
        digest = hashlib.sha1(str(path.resolve()).encode()).hexdigest()[:11]
        meta = {"id": digest, "title": path.stem, "source": str(path.resolve())}
        video = folder / f"{datetime.date.today():%Y-%m-%d}-{digest}" / f"video{path.suffix}"
        video.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, video)
        return meta, video
    info = json.loads(ytdlp("--skip-download", "--dump-single-json", "--no-playlist", source))
    meta = {"url": source, **{k: info.get(k) for k in KEEP}}
    video = folder / f"{datetime.date.today():%Y-%m-%d}-{meta['id']}" / "video.mp4"
    video.parent.mkdir(parents=True, exist_ok=True)
    ytdlp("-q", "--no-playlist", "-f", "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b",
          "--merge-output-format", "mp4", "-o", str(video), source)
    return meta, video


def frames(video: Path, out: Path, start: float | None, end: float | None) -> int:
    (out / "frames").mkdir(exist_ok=True)
    window = [*(["-ss", str(start)] if start else []), *(["-to", str(end)] if end else [])]
    run("ffmpeg", "-loglevel", "error", "-y", *window, "-i", str(video), "-vf",
        f"select='gt(scene,{SCENE_CHANGE})'", "-fps_mode", "vfr", "-q:v", "3", str(out / "frames" / "f_%04d.jpg"))
    count = len(list((out / "frames").glob("f_*.jpg")))
    if count:
        run("ffmpeg", "-loglevel", "error", "-y", "-i", str(out / "frames" / "f_%04d.jpg"), "-vf",
            "scale=400:-1,tile=5x4", str(out / "sheet_%02d.jpg"))
    return count


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("source", help="a video link or a local video file")
    parser.add_argument("--out", type=Path, default=Path("video-context"))
    parser.add_argument("--frames-from", type=float)
    parser.add_argument("--frames-to", type=float)
    parser.add_argument("--lang", default="en", help="spoken language for whisper, or 'auto'")
    args = parser.parse_args()
    for tool in ("yt-dlp", "ffmpeg", "whisper-cli"):
        if not shutil.which(tool):
            sys.exit(f"{tool} is not installed")
    if not Path(MODEL).is_file():
        sys.exit(f"no whisper model at {MODEL}; set WHISPER_MODEL")

    meta, video = fetch(args.source, args.out)
    out = video.parent
    audio = out / "audio.wav"
    try:
        (out / "meta.json").write_text(json.dumps(meta, indent=2))
        run("ffmpeg", "-loglevel", "error", "-y", "-i", str(video), "-ar", "16000", "-ac", "1", str(audio))
        run("whisper-cli", "-m", MODEL, "-f", str(audio), "-l", args.lang, "-otxt", "-of", str(out / "transcript"), "-np")
        count = frames(video, out, args.frames_from, args.frames_to)
    finally:
        video.unlink(missing_ok=True)
        audio.unlink(missing_ok=True)
    words = len((out / "transcript.txt").read_text().split())
    print(f"{meta['title']} ({meta.get('channel') or 'local'}, {meta.get('duration_string') or '?'}): "
          f"{words} words, {count} frames -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
