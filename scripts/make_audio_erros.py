"""8-bit soundtrack for a scene-list video.
Usage: python3 scripts/make_audio_erros.py <project_root> [src/<video>.json] [<prefix>]
Writes public/<prefix>_full.wav (music+sfx) and public/<prefix>_sfx.wav (sfx only)."""
import json, sys, wave
from pathlib import Path
import numpy as np

root = Path(sys.argv[1])
data = json.loads((root / (sys.argv[2] if len(sys.argv) > 2 else "src/erros.json")).read_text())
PREFIX = sys.argv[3] if len(sys.argv) > 3 else "erros"
SR, fps = 44100, data["fps"]
total_frames = sum(s["dur"] for s in data["segments"])
N = int(total_frames / fps * SR)
f2s = lambda fr: int(fr / fps * SR)
hz = lambda n: 440.0 * 2 ** ((n - 69) / 12)
rng = np.random.default_rng(7)

def sq(freq, dur, duty=0.5, vol=0.3, decay=6.0):
    t = np.arange(int(dur * SR)) / SR
    ph = (t * freq) % 1.0 if np.isscalar(freq) else np.cumsum(freq / SR) % 1.0
    return np.where(ph < duty, 1.0, -1.0) * np.exp(-t * decay) * vol

def tri(freq, dur, vol=0.35):
    t = np.arange(int(dur * SR)) / SR
    w = 4 * np.abs((t * freq) % 1.0 - 0.5) - 1
    return w * np.minimum(1, (dur - t) * 40) * vol

def nz(dur, vol=0.25, decay=8.0, hold=6):
    n = int(dur * SR)
    raw = np.repeat(rng.uniform(-1, 1, n // hold + 1), hold)[:n]
    return raw * np.exp(-np.arange(n) / SR * decay) * vol

def put(buf, sig, s):
    e = min(len(buf), s + len(sig))
    if s < len(buf): buf[s:e] += sig[: e - s]

music = np.zeros(N); sfx = np.zeros(N)

# Music: 140 BPM, Am F C G loop with a little lead hook
step = 60 / 140 / 2
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])]
lead = [76, None, 74, 72, None, 72, 74, None, 76, None, 79, None, 76, 74, 72, None]
for i in range(int(N / SR / step)):
    bass, chord = prog[(i // 8) % 4]
    s = int(i * step * SR)
    if i % 2 == 0: put(music, tri(hz(bass if i % 4 == 0 else bass + 12), step * 0.9, vol=0.3), s)
    put(music, sq(hz(chord[i % 3] + 12), step * 0.8, duty=0.25, vol=0.06, decay=10), s)
    if i % 4 == 2: put(music, nz(0.05, vol=0.09, decay=45), s)
    if i % 8 == 0: put(music, sq(np.linspace(160, 50, int(0.08 * SR)), 0.08, vol=0.18, decay=20), s)
    if (i // 32) % 2 == 1 and lead[i % 16]: put(music, sq(hz(lead[i % 16]), step * 0.9, duty=0.5, vol=0.05, decay=4), s)

def add(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[: len(x)] += x
    return out

def sweep(a, b, dur):
    return np.linspace(a, b, int(dur * SR))

def make(kind):
    if kind == "jingle":
        out = np.zeros(int(0.8 * SR))
        for j, n in enumerate([72, 76, 79, 84]): put(out, sq(hz(n), 0.14, vol=0.22, decay=5), int(j * 0.09 * SR))
        put(out, sq(hz(88), 0.4, vol=0.2, decay=4), int(0.36 * SR)); return out
    if kind == "pop": return sq(sweep(300, 900, 0.07), 0.07, duty=0.5, vol=0.2, decay=25)
    if kind == "whoosh":
        d = 0.35; t = np.arange(int(d * SR)) / SR
        env = np.sin(np.pi * t / d)
        return nz(d, vol=0.3, decay=0, hold=3) * env + sq(sweep(180, 900, d), d, vol=0.05, decay=3) * env
    if kind == "impact": return add(nz(0.4, vol=0.4, decay=9, hold=14), sq(sweep(120, 40, 0.3), 0.3, vol=0.3, decay=7))
    if kind == "alarm":
        out = np.zeros(int(0.9 * SR))
        for j in range(4): put(out, sq(hz(84 if j % 2 == 0 else 79), 0.2, vol=0.16, decay=1), int(j * 0.22 * SR))
        return out
    if kind == "ding":
        out = sq(hz(84), 0.12, vol=0.2, decay=8); full = np.zeros(int(0.6 * SR))
        put(full, out, 0); put(full, sq(hz(91), 0.45, vol=0.2, decay=5), int(0.1 * SR)); return full
    if kind == "beep": return sq(hz(81), 0.18, vol=0.18, decay=2)
    if kind == "launch":
        d = 0.9
        return sq(sweep(70, 260, d), d, duty=0.3, vol=0.18, decay=1.5) + nz(d, vol=0.12, decay=2, hold=10)
    if kind == "clunk": return nz(0.12, vol=0.4, decay=25, hold=20) + sq(80, 0.12, vol=0.3, decay=20)
    if kind == "buzz": return sq(sweep(110, 100, 0.5), 0.5, duty=0.5, vol=0.2, decay=2)
    if kind == "thud": return add(sq(sweep(140, 50, 0.15), 0.15, vol=0.3, decay=14), nz(0.08, vol=0.2, decay=30, hold=16))
    if kind == "coin":
        full = np.zeros(int(0.5 * SR)); put(full, sq(hz(83), 0.07, vol=0.22, decay=2), 0)
        put(full, sq(hz(88), 0.35, vol=0.22, decay=5), int(0.07 * SR)); return full
    if kind == "powerup":
        full = np.zeros(int(0.6 * SR))
        for j in range(10): put(full, sq(hz(60 + j * 2), 0.06, duty=0.25, vol=0.18, decay=4), int(j * 0.045 * SR))
        return full
    if kind == "tick": return sq(hz(96), 0.02, vol=0.1, decay=60)
    raise ValueError(kind)

start = 0
for seg in data["segments"]:
    for fr, kind in seg["sfx"]:
        if kind.startswith("ticks"):
            _, until, every = kind.split(":")
            for k in range(fr, int(until), int(every)): put(sfx, make("tick"), f2s(start + k))
        else:
            put(sfx, make(kind), f2s(start + fr))
    start += seg["dur"]

def finish(x, name):
    fade = int(0.6 * SR); x = x.copy(); x[-fade:] *= np.linspace(1, 0, fade)
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    x = np.round(x * 127) / 127
    with wave.open(str(root / "public" / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    print("wrote", name, round(len(x) / SR, 2), "s")

# Music sits low so the narration fits on top later
finish(music / np.abs(music).max() * 0.35 + sfx / np.abs(sfx).max() * 0.75, f"{PREFIX}_full.wav")
finish(sfx, f"{PREFIX}_sfx.wav")
