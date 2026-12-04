"""Crawl timer track: 2:05 of silence with a bell struck at 0:30, 1:00, 1:30,
and twice at 2:00 (the end). The bell is built from sine waves (additive
synthesis), no voice, no samples, no AI."""
import numpy as np, wave, sys
SR = 44100
def bell(f0=740.0, dur=4.5):
    t = np.arange(int(SR * dur)) / SR
    parts = [(0.5, 0.22, 3.2), (1.0, 1.0, 2.6), (1.004, 0.35, 2.4), (2.0, 0.45, 1.5),
             (2.76, 0.30, 1.0), (5.40, 0.14, 0.55), (8.93, 0.06, 0.3)]
    y = np.zeros_like(t)
    for r, a, d in parts:
        y += a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / d * 2.2)
    attack = np.minimum(1, t / 0.004)
    tail = np.minimum(1, (dur - t) / 0.4)
    return y * attack * np.clip(tail, 0, 1)
LEN = 125.0
y = np.zeros(int(SR * LEN))
b = bell()
for at in (30.0, 60.0, 90.0, 120.0, 120.65):
    i = int(at * SR); n = min(len(b), len(y) - i)
    y[i:i + n] += b[:n]
y = y / np.abs(y).max() * 10 ** (-2 / 20)
pcm = (y * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# a single strike, for listening
pcm1 = (b / np.abs(b).max() * 10 ** (-2 / 20) * 32767).astype('<i2')
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm1.tobytes())
