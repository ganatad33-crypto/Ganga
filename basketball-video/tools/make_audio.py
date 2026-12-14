"""Synthesize an original, license-free music bed and sound effects for the video.

Usage: python3 tools/make_audio.py public
Writes public/music.wav and public/sfx/*.wav
"""
import sys, os, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
out_dir = sys.argv[1] if len(sys.argv) > 1 else "public"
os.makedirs(os.path.join(out_dir, "sfx"), exist_ok=True)


def write(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    data = (x * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t(sec):
    return np.arange(int(SR * sec)) / SR


def env(n, a=0.005, d=0.2):
    tt = np.arange(n) / SR
    e = np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)
    return e


def lowpass(x, alpha):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def onepole_lp_fast(x, alpha):
    # vectorised-ish via scipy-free IIR using cumulative trick is hard; use chunked python loop
    return lowpass(x, alpha)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# ---------------- music ----------------
BPM = 112
beat = 60 / BPM
bars = 16
total = bars * 4 * beat
N = int(total * SR)
mix = np.zeros((N, 2))


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    l = gain * (1 - max(0, pan))
    r = gain * (1 + min(0, pan))
    mix[i : i + len(sig), 0] += sig * l
    mix[i : i + len(sig), 1] += sig * r


def kick():
    tt = t(0.35)
    f = 50 + 90 * np.exp(-tt * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 9)


def clap():
    n = int(0.25 * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 0.15)
    e = env(n, 0.001, 0.07)
    return noise * e * 0.6


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 0.5)
    return noise * env(n, 0.0005, 0.06 if open_ else 0.015) * 0.25


def bass(note, dur):
    tt = t(dur)
    f = midi(note)
    s = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * tt)
    s = lowpass(s, 0.08)
    return s * env(len(tt), 0.005, dur * 0.8) * 0.55


def pluck(note, dur=0.3):
    tt = t(dur)
    f = midi(note)
    s = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt) + 0.15 * np.sin(6 * np.pi * f * tt))
    return s * env(len(tt), 0.002, 0.12) * 0.22


def marimba(note, dur=0.5):
    tt = t(dur)
    f = midi(note)
    s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 25)
    return s * env(len(tt), 0.001, 0.18) * 0.28


K, C, H, HO = kick(), clap(), hat(), hat(True)
# C - G - Am - F, playful
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
roots = [36, 43, 45, 41]
melody = [72, 74, 76, 79, 76, 74, 72, 74, 71, 72, 74, 76, 74, 72, 71, 67,
          69, 72, 76, 77, 76, 72, 69, 72, 72, 69, 65, 69, 72, 74, 72, None]
for bar in range(bars):
    b0 = bar * 4 * beat
    ci = bar % 4
    for q in range(4):
        add(K, b0 + q * beat, gain=0.9 if q in (0, 2) else 0.0)
        if q in (1, 3):
            add(C, b0 + q * beat, gain=0.7)
    if bar % 2 == 1:
        add(K, b0 + 2.5 * beat, gain=0.6)
    for e8 in range(8):
        add(HO if e8 % 2 == 1 and bar % 4 == 3 and e8 == 7 else H, b0 + e8 * beat / 2, pan=0.3, gain=1.0)
    # bass bounce
    for e8, off in enumerate([0, 0, 12, 0, 0, 12, 7, 0]):
        add(bass(roots[ci] + off, beat / 2 * 0.9), b0 + e8 * beat / 2, gain=0.9)
    # chord plucks on offbeats
    for e8 in (1, 3, 5, 7):
        for n in chords[ci]:
            add(pluck(n + 12), b0 + e8 * beat / 2, pan=-0.35, gain=0.8)
    # melody from bar 4 onward
    if bar >= 4:
        for e8 in range(8):
            idx = ((bar - 4) % 4) * 8 + e8
            n = melody[idx]
            if n is not None and (e8 % 2 == 0 or bar % 2 == 1):
                add(marimba(n), b0 + e8 * beat / 2, pan=0.2, gain=0.9)

# gentle master lowpass on hats region not needed; normalise and fade loop edges lightly
fade = int(0.01 * SR)
mix[:fade] *= np.linspace(0, 1, fade)[:, None]
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
write(os.path.join(out_dir, "music.wav"), mix)

# ---------------- SFX ----------------
S = os.path.join(out_dir, "sfx")

# bounce: pitched thump
tt = t(0.25)
f = 110 + 120 * np.exp(-tt * 40)
write(os.path.join(S, "bounce.wav"), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18))

# swish: net sound (filtered noise swell)
n = int(0.45 * SR)
noise = rng.standard_normal(n)
x = noise - lowpass(noise, 0.25)
e = np.sin(np.linspace(0, np.pi, n)) ** 2
write(os.path.join(S, "swish.wav"), x * e)

# whoosh: sweep
n = int(0.5 * SR)
noise = rng.standard_normal(n)
out = np.zeros(n)
acc = 0.0
for i in range(n):
    a = 0.02 + 0.3 * (i / n)
    acc += a * (noise[i] - acc)
    out[i] = acc
write(os.path.join(S, "whoosh.wav"), out * np.sin(np.linspace(0, np.pi, n)))

# pop
tt = t(0.12)
f = 600 + 900 * np.exp(-tt * 60)
write(os.path.join(S, "pop.wav"), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 35))

# ding (bell)
tt = t(1.2)
sig = sum(a * np.sin(2 * np.pi * 1318.5 * m * tt) * np.exp(-tt * d) for a, m, d in [(1, 1, 3), (0.5, 2.0, 5), (0.3, 3.01, 8)])
write(os.path.join(S, "ding.wav"), sig)

# buzzer (game horn)
tt = t(0.9)
sig = np.sign(np.sin(2 * np.pi * 220 * tt)) + 0.6 * np.sign(np.sin(2 * np.pi * 277 * tt))
sig = lowpass(sig, 0.2) * np.minimum(1, tt / 0.02) * np.minimum(1, (0.9 - tt) / 0.1)
write(os.path.join(S, "buzzer.wav"), sig)

# cheer: crowd-like noise with swells
n = int(2.2 * SR)
noise = rng.standard_normal(n)
band = lowpass(noise, 0.12) - lowpass(noise, 0.02)
mod = 0.7 + 0.3 * np.sin(2 * np.pi * 5.3 * np.arange(n) / SR) * np.sin(2 * np.pi * 0.7 * np.arange(n) / SR)
e = np.minimum(1, np.arange(n) / (0.25 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.9 * SR))
write(os.path.join(S, "cheer.wav"), band * mod * e)

# drumroll
n = int(1.4 * SR)
roll = np.zeros(n)
step = int(0.045 * SR)
for i in range(0, n - 2000, step):
    m = int(0.04 * SR)
    hit = rng.standard_normal(m) * env(m, 0.0005, 0.02)
    roll[i : i + m] += hit * (0.4 + 0.6 * i / n)
write(os.path.join(S, "drumroll.wav"), roll - lowpass(roll, 0.05))

# boing (funny)
tt = t(0.6)
f = 220 + 160 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 4)
write(os.path.join(S, "boing.wav"), np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4))
print("done", total, "sec music")
