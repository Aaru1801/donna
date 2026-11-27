"""Stitch the demo call's nine ElevenLabs clips (team/video/public/voices/turn0-8.wav) into one MP3.

Writes public/media/call.mp3 and src/donna/call.json: each turn's start and length in the stitched
file, plus the loudness envelope (30 values a second, from the video's voices.json) that drives the orb.
Run: python3 -I scripts/build-call-audio.py   (needs ffmpeg and ffprobe)
"""
import json, subprocess, sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
VOICES = SITE.parent / "team" / "video" / "public" / "voices"
ENV = json.loads((SITE.parent / "team" / "video" / "src" / "donna" / "voices.json").read_text())
GAP = 0.55  # seconds of silence between turns
SR = 44100

def duration(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())

clips = [VOICES / f"turn{k}.wav" for k in range(9)]
inputs, parts, turns, t = [], [], [], 0.0
for k, clip in enumerate(clips):
    d = duration(clip)
    turns.append({"i": k, "who": ENV[str(k)]["who"], "start": round(t, 3), "dur": round(d, 3), "env": ENV[str(k)]["env"]})
    inputs += ["-i", str(clip)]
    parts.append(f"[{k}:a]aresample={SR},aformat=channel_layouts=mono[a{k}]")
    t += d + (GAP if k < len(clips) - 1 else 0)
labels = []
for k in range(len(clips)):
    labels.append(f"[a{k}]")
    if k < len(clips) - 1:
        parts.append(f"anullsrc=r={SR}:cl=mono,atrim=duration={GAP}[s{k}]")
        labels.append(f"[s{k}]")
graph = ";".join(parts) + ";" + "".join(labels) + f"concat=n={len(labels)}:v=0:a=1[out]"
out = SITE / "public" / "media" / "call.mp3"
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *inputs, "-filter_complex", graph,
                "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "128k", "-ar", str(SR), str(out)], check=True)
total = duration(out)
(SITE / "src" / "donna" / "call.json").write_text(json.dumps({"envRate": 30, "total": round(total, 3), "turns": turns}))
print(f"call.mp3 {out.stat().st_size/1e6:.2f} MB, {total:.2f} s, expected {t:.2f} s")
for x in turns:
    print(f"  turn {x['i']} {x['who']:5} start {x['start']:6.2f} dur {x['dur']:5.2f}")
