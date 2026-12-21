"""A light lo-fi music bed for the promo, synthesised from scratch (no samples, no licence questions).

100 BPM, 4/4, Fmaj7 - Em7 - Dm7 - Cmaj7. The beat grid lines up with the video:
1 beat = 18 frames at 30 fps, and bar 1 starts PICKUP seconds in, so the drop
(drums + bass come in) lands on the frame where the product name appears.

    python3 music/make_music.py [seconds]      -> public/music/bed.wav
"""
import sys, wave, pathlib
import numpy as np

SR = 44100
BPM = 100
BEAT = 60 / BPM            # 0.6 s = 18 frames
BAR = 4 * BEAT
PICKUP = 2 * BEAT          # bar 1 starts at 1.2 s (frame 36)
DROP_BAR = 2               # drums and bass enter at bar 2 (frame 108)
LEN = float(sys.argv[1]) if len(sys.argv) > 1 else 70.8  # = PROMO_LEN / 30; change both together
OUTRO_BARS = 2             # drums leave for the last 2 bars
rng = np.random.default_rng(7)

N = int(LEN * SR)
L = np.zeros(N); R = np.zeros(N)
t_of = lambda bar, beat=0.0: PICKUP + (bar - 1) * BAR + beat * BEAT
nbars = int((LEN - PICKUP) / BAR) + 1
last_full = int((LEN - PICKUP) / BAR)  # bars that fit fully
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0:
        return
    j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))


def env(n, a=0.004, tau=0.5):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / tau)


def ep(m, dur, vel=1.0):
    """electric-piano-ish tone: sine + soft 2nd harmonic + a short bell partial, gentle tremolo"""
    n = int((dur + 0.8) * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.28 * np.exp(-t / 0.35) * np.sin(2 * np.pi * 2 * f * t) \
        + 0.06 * np.exp(-t / 0.08) * np.sin(2 * np.pi * 7.1 * f * t)
    e = env(n, 0.006, 1.6) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.18))
    return vel * s * e * (1 + 0.08 * np.sin(2 * np.pi * 4.6 * t))


def pluck(m, vel=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.12) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.06)
    return vel * s * env(n, 0.003, 0.28)


def bass(m, dur):
    n = int((dur + 0.15) * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(1, t / 0.01) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.05)) * np.exp(-t / 2.5)


def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(48 + 70 * np.exp(-t / 0.03)) / SR
    return np.sin(ph) * np.exp(-t / 0.16) * np.minimum(1, t / 0.002)


def band(noise, lo, hi):
    F = np.fft.rfft(noise); fr = np.fft.rfftfreq(len(noise), 1 / SR)
    F *= np.exp(-((np.log((fr + 1) / np.sqrt(lo * hi))) / np.log(hi / lo)) ** 2 * 2)
    return np.fft.irfft(F, len(noise))


def snap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    s = band(rng.standard_normal(n), 900, 5000) * np.exp(-t / 0.06) + 0.4 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05)
    return s / np.abs(s).max()


def hat(open_=False):
    n = int(0.12 * SR); t = np.arange(n) / SR
    s = band(rng.standard_normal(n), 6000, 14000) * np.exp(-t / (0.05 if open_ else 0.018))
    return s / np.abs(s).max()


# chords as MIDI voicings (around middle C), bass roots below
CHORDS = [
    ([53, 57, 60, 64, 67], 41),  # Fmaj7 (add 9 feel on top)
    ([52, 55, 59, 62, 67], 40),  # Em7
    ([50, 53, 57, 60, 64], 38),  # Dm7 (add 9)
    ([48, 52, 55, 59, 62], 36),  # Cmaj7 (add 9)
]
# a small pentatonic hook that comes back every 4 bars after the drop
MOTIF = [(0, 76), (0.75, 79), (1.5, 81), (2.5, 79), (3.0, 76), (4.5, 74), (5.0, 72), (6.0, 74)]

KICK, SNAP, HAT, SNAP_HAT = kick(), snap(), hat(), hat(True)
# pickup: two soft EP notes leading into bar 1
add(ep(72, 0.4, 0.35), 0.0, 0.5, 0.3); add(ep(74, 0.4, 0.35), BEAT, 0.5, 0.3)

for b in range(1, nbars + 1):
    voic, root = CHORDS[(b - 1) % 4]
    t0 = t_of(b)
    if t0 >= LEN:
        break
    outro = b > last_full - OUTRO_BARS
    drums = DROP_BAR <= b and not outro
    # electric piano: hit on 1, push on the "and" of 2, a soft touch on 4
    for i, m in enumerate(voic):
        pan = -0.35 + 0.7 * i / (len(voic) - 1)
        add(ep(m, 1.4 * BEAT, 0.9), t0 + 0.012 * i, 0.16, pan)
        add(ep(m, 0.8 * BEAT, 0.6), t0 + 2.5 * BEAT + 0.01 * i, 0.13, pan)
        if not outro:
            add(ep(m + 12 if i == len(voic) - 1 else m, 0.4 * BEAT, 0.4), t0 + 3.5 * BEAT, 0.08, pan)
    if drums:
        add(bass(root, 1.6 * BEAT), t0, 0.42)
        add(bass(root, 0.8 * BEAT), t0 + 2 * BEAT, 0.34)
        add(bass(root + 7, 0.4 * BEAT), t0 + 3.5 * BEAT, 0.26)
        for k in (0, 2, 2.75):
            add(KICK, t0 + k * BEAT, 0.55 if k != 2.75 else 0.35)
        for k in (1, 3):
            add(SNAP, t0 + k * BEAT, 0.16, 0.1)
    if b >= 1 and not outro:
        for e in range(8):  # swung eighths
            sw = 0.09 * BEAT if e % 2 else 0
            add(SNAP_HAT if e == 7 else HAT, t0 + e * 0.5 * BEAT + sw, (0.06 if e % 2 else 0.09) * (1 if drums else 0.6), 0.25)
    if drums and (b - DROP_BAR) % 4 in (2, 3):
        half = (b - DROP_BAR) % 4 - 2
        for beat, m in MOTIF:
            if half * 4 <= beat < half * 4 + 4:
                add(pluck(m, 0.8), t0 + (beat - half * 4) * BEAT, 0.09, -0.2)

mix = np.stack([L, R])
# warm it up: gentle FFT low-pass (lo-fi), a touch of saturation, faint vinyl noise
F = np.fft.rfft(mix, axis=1); fr = np.fft.rfftfreq(N, 1 / SR)
F *= 1 / np.sqrt(1 + (fr / 6500) ** 4)
mix = np.fft.irfft(F, N, axis=1)
mix = np.tanh(mix * 1.4) / 1.4
crackle = np.zeros(N); idx = rng.integers(0, N, int(LEN * 6)); crackle[idx] = rng.standard_normal(len(idx)) * 0.05
mix += band(rng.standard_normal(N), 800, 9000) * 0.0025 + crackle
# fades: in over the pickup, out over the last 1.6 s
t = np.arange(N) / SR
mix *= np.clip(t / 0.25, 0, 1) * np.clip((LEN - t) / 1.6, 0, 1)
mix *= 10 ** (-1 / 20) / np.abs(mix).max()  # peak -1 dBFS; the video sets the final level
out = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'music' / 'bed.wav'
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype('<i2').tobytes())
print('wrote', out, '%.1f s' % LEN, 'drop at %.2f s' % t_of(DROP_BAR))
