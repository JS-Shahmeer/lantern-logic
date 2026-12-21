"""
Synthesizes Lantern Logic's sound effects as small 16-bit mono WAV files.
All sounds are generated here from sine waves and noise, so they are original.

    python3 tools/sounds/make_sounds.py

Writes assets/sounds/*.wav
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parents[2] / "assets" / "sounds"
random.seed(2026)


def write(name, samples):
    OUT.mkdir(parents=True, exist_ok=True)
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = 0.85 / peak
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * scale)) * 32767)) for s in samples))


def bell(freq, dur, decay=4.5, start=0.0, total=None, gain=1.0, out=None):
    """A soft wind-chime tone: sine with a quiet octave and fifth, fast attack, exponential decay."""
    total = total or dur
    out = out if out is not None else [0.0] * int(total * RATE)
    s0 = int(start * RATE)
    for k in range(int(dur * RATE)):
        t = k / RATE
        env = min(1.0, t / 0.004) * math.exp(-decay * t)
        v = (math.sin(2 * math.pi * freq * t)
             + 0.25 * math.sin(2 * math.pi * freq * 2 * t)
             + 0.08 * math.sin(2 * math.pi * freq * 3 * t + 0.4))
        if s0 + k < len(out):
            out[s0 + k] += gain * env * v
    return out


# Lantern chimes: a pentatonic scale that rises as the board fills.
C5 = 523.25
for i, semis in enumerate([0, 2, 4, 7, 9, 12, 14, 16, 19, 21]):
    write(f"chime-{i}", bell(C5 * 2 ** (semis / 12), 0.9))

# Mark (cross): a tiny wooden tick.
tick = []
for k in range(int(0.05 * RATE)):
    t = k / RATE
    tick.append(math.exp(-90 * t) * math.sin(2 * math.pi * 1800 * t) * 0.6 + (random.random() * 2 - 1) * math.exp(-160 * t) * 0.3)
write("mark", tick)

# Short circuit: buzzy crackle that cuts in and out, dropping in pitch.
fizz = []
lp = 0.0
for k in range(int(0.42 * RATE)):
    t = k / RATE
    gate = 1.0 if (k // 350) % 3 else 0.25
    noise = random.random() * 2 - 1
    lp += 0.35 * (noise - lp)
    buzz = 0.5 * math.copysign(1, math.sin(2 * math.pi * (140 - 120 * t) * t))
    fizz.append((lp * 0.8 + buzz * 0.4) * gate * math.exp(-5 * t))
write("fizzle", fizz)

# Hint: two quick sparkles.
hint = bell(1318.5, 0.5, decay=7, total=0.6, gain=0.7)
bell(1760.0, 0.45, decay=7, start=0.09, out=hint, gain=0.6)
write("hint", hint)

# Win: a warm rising arpeggio (G major) with a long tail, plus soft crickets.
win = [0.0] * int(2.4 * RATE)
for n, semis in enumerate([0, 4, 7, 12, 16]):
    bell(392.0 * 2 ** (semis / 12), 2.0, decay=2.2, start=n * 0.12, out=win, gain=0.8)
for k in range(len(win)):
    t = k / RATE
    if t > 0.7:
        chirp = (math.sin(2 * math.pi * 4400 * t) * (0.5 + 0.5 * math.sin(2 * math.pi * 30 * t))) * (1 if int(t * 3.2) % 2 else 0)
        win[k] += 0.04 * chirp * math.exp(-1.2 * (t - 0.7))
write("win", win)

print(f"Wrote sounds to {OUT}")
