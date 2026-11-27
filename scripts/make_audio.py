"""Synthesizes the full 8-bit soundtrack (music + SFX) aligned to src/timeline.json."""
import json
import sys
import wave
from pathlib import Path

import numpy as np

root = Path(sys.argv[1])
tl = json.loads((root / "src/timeline.json").read_text())
SR = 44100
fps = tl["fps"]
total = int(tl["duration"] / fps * SR)
out = np.zeros(total)


def f2s(frame):
    return int(frame / fps * SR)


def note_hz(n):  # MIDI note -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def square(freq, dur, duty=0.5, vol=0.3, decay=6.0):
    t = np.arange(int(dur * SR)) / SR
    if np.isscalar(freq):
        phase = (t * freq) % 1.0
    else:
        phase = np.cumsum(freq / SR) % 1.0
    wave_ = np.where(phase < duty, 1.0, -1.0)
    env = np.exp(-t * decay)
    return wave_ * env * vol


def triangle(freq, dur, vol=0.35):
    t = np.arange(int(dur * SR)) / SR
    phase = (t * freq) % 1.0
    w = 4 * np.abs(phase - 0.5) - 1
    env = np.minimum(1, (dur - t) * 40)
    return w * env * vol


def noise(dur, vol=0.25, decay=8.0):
    n = int(dur * SR)
    # 8-bit style: sample-and-hold noise
    hold = 6
    raw = np.repeat(np.random.default_rng(1).uniform(-1, 1, n // hold + 1), hold)[:n]
    t = np.arange(n) / SR
    return raw * np.exp(-t * decay) * vol


def mix(sig, start):
    end = min(total, start + len(sig))
    if start < total:
        out[start:end] += sig[: end - start]


# ---- Background chiptune: bass + arpeggio, 150 BPM ----
bpm = 150
step = 60 / bpm / 2  # eighth notes
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (40, [52, 55, 59])]  # Am F G Em
n_steps = int(total / SR / step)
for i in range(n_steps):
    bar = (i // 8) % len(prog)
    bass, chord = prog[bar]
    s = int(i * step * SR)
    if i % 2 == 0:
        mix(triangle(note_hz(bass if i % 4 == 0 else bass + 12), step * 0.9, vol=0.28), s)
    mix(square(note_hz(chord[i % 3] + 12), step * 0.8, duty=0.25, vol=0.07, decay=10), s)
    if i % 4 == 2:
        mix(noise(0.06, vol=0.08, decay=40), s)

# Duck the music under the dialog typing
d = tl["dialog"]
duck_s, duck_e = f2s(tl["drive"]["start"] + 10), f2s(tl["drive"]["end"])
out[duck_s:duck_e] *= 0.55

# ---- Typing blips (match the on-screen typewriter) ----
text = d["text"]
prev = 0
for k in range(1, len(text) + 1):
    frame = d["start"] + k / d["charsPerFrame"]
    if text[k - 1] != " " and k % 2 == 0:
        mix(square(note_hz(76 + (k % 3)), 0.035, duty=0.5, vol=0.12, decay=30), f2s(frame))

# ---- One-shot SFX ----
for sfx in tl["sfx"]:
    s = f2s(sfx["frame"])
    kind = sfx["type"]
    if kind == "jingle":
        for j, n in enumerate([72, 76, 79, 84]):
            mix(square(note_hz(n), 0.14, duty=0.5, vol=0.22, decay=5), s + int(j * 0.09 * SR))
        mix(square(note_hz(88), 0.4, duty=0.5, vol=0.2, decay=4), s + int(0.36 * SR))
    elif kind == "whoosh":
        dur = 0.5
        t = np.arange(int(dur * SR)) / SR
        sweep = 200 + 1400 * (t / dur) ** 2
        mix(square(sweep, dur, duty=0.5, vol=0.12, decay=2) + noise(dur, vol=0.15, decay=4), s)
    elif kind == "coin":
        mix(square(note_hz(83), 0.07, vol=0.22, decay=2), s)
        mix(square(note_hz(88), 0.35, vol=0.22, decay=5), s + int(0.07 * SR))
    elif kind == "powerup":
        for j in range(10):
            mix(square(note_hz(60 + j * 2), 0.06, duty=0.25, vol=0.18, decay=4), s + int(j * 0.045 * SR))

# Fade out + normalize, then crush to 8-bit-ish resolution for grit
fade = int(0.4 * SR)
out[-fade:] *= np.linspace(1, 0, fade)
out /= max(1e-9, np.abs(out).max()) / 0.85
out = np.round(out * 127) / 127

pcm = (out * 32767).astype(np.int16)
dst = root / "public/soundtrack.wav"
dst.parent.mkdir(exist_ok=True)
with wave.open(str(dst), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", dst, len(pcm) / SR, "s")
