"""Find single-frame glitches (an overlay or block that vanishes/changes for one frame only).
Usage: python3 scripts/check_flicker.py out/<video>.mp4
Prints the frames where a region differs from both neighbours while the neighbours agree.
0 frames = clean. Intentional blinks every few frames can show up too: look at the list before acting.
Cause seen so far: rendering with --concurrency=2 (software GL). Render with --concurrency=1."""
import subprocess, sys
import numpy as np

path = sys.argv[1]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", "scale=108:192", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 192, 108, 3).astype(np.int16)
blk = lambda x: np.abs(x).reshape(16, 12, 9, 12, 3).mean(axis=(1, 3, 4))
bad = [f for f in range(1, len(a) - 1) if (np.minimum(blk(a[f] - a[f - 1]), blk(a[f] - a[f + 1])) - blk(a[f - 1] - a[f + 1])).max() > 25]
print(f"{path}: {len(a)} frames, {len(bad)} glitch frames")
if bad:
    print(bad[:60])
sys.exit(1 if bad else 0)
