import numpy as np, soundfile as sf, librosa, json, scipy.signal as ss
SR = 44100
y, _ = librosa.load('song.mp3', sr=SR, mono=False)   # (2, n)
song_len = y.shape[1] / SR
cards = json.load(open('vid/src/cards.json'))
T_END = cards['end']
n = int(np.ceil(T_END * SR))
out = np.zeros((2, n), np.float32)
out[:, :y.shape[1]] = y
rng = np.random.default_rng(3)
def at(t): return int(t * SR)
# 1) echo/wash of the last beat: last 0.9s convolved with a 7s decaying-noise IR
seg = y[:, at(song_len - 0.9):]
L = at(7.0); tt = np.arange(L) / SR
ir = rng.normal(0, 1, (2, L)) * np.exp(-tt / 1.6)
b, a = ss.butter(2, 2500 / (SR / 2), 'low'); ir = ss.lfilter(b, a, ir)
wash = np.stack([ss.fftconvolve(seg[c], ir[c]) for c in range(2)])
wash /= np.max(np.abs(wash)) + 1e-9; wash *= 0.22
s0 = at(song_len - 0.9); e0 = min(n, s0 + wash.shape[1]); out[:, s0:e0] += wash[:, :e0 - s0]
# 2) quiet drone on the song's tonic
chroma = librosa.feature.chroma_cqt(y=librosa.to_mono(y)[::2], sr=SR // 2).mean(1)
tonic = int(np.argmax(chroma)); f0 = librosa.midi_to_hz(33 + ((tonic - 9) % 12))  # around A2
t0 = cards['start'] - 0.5; N = n - at(t0); tt = np.arange(N) / SR
lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * tt)
drone = (np.sin(2 * np.pi * f0 * tt) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * tt + 1) + 0.35 * np.sin(2 * np.pi * f0 * 2 * tt + 2)) * lfo
air = ss.lfilter(*ss.butter(2, [300 / (SR / 2), 1800 / (SR / 2)], 'band'), rng.normal(0, 1, N)) * 0.6
env = np.clip(tt / 3.0, 0, 1) * np.clip((tt[-1] - tt) / 3.0, 0, 1)
pad = (drone * 0.05 + air * 0.025) * env
out[0, at(t0):] += pad; out[1, at(t0):] += pad * 0.97
# 3) whoosh at each card start + soft low hit on final card
for k, c in enumerate(cards['cards']):
    W = at(0.9); tw = np.arange(W) / SR
    nz = rng.normal(0, 1, W)
    sos = ss.butter(2, [400 / (SR / 2), 6000 / (SR / 2)], 'band', output='sos'); nz = ss.sosfilt(sos, nz)
    envw = np.sin(np.pi * np.clip(tw / 0.9, 0, 1)) ** 2
    wh = nz * envw * 0.08
    st = at(c['s'] - 0.45)
    out[0, st:st + W] += wh * (1 - 0.4 * np.linspace(0, 1, W)); out[1, st:st + W] += wh * (0.6 + 0.4 * np.linspace(0, 1, W))
    if c['kind'] == 'final':
        H = at(3.0); th = np.arange(H) / SR
        hit = np.sin(2 * np.pi * 48 * th) * np.exp(-th / 0.9) * 0.35
        out[:, at(c['s']):at(c['s']) + H] += hit
out[:, -at(1.0):] *= np.linspace(1, 0, at(1.0))
out /= max(1.0, np.max(np.abs(out)) / 0.98)
sf.write('vid/public/song_ext.wav', out.T, SR)
print('tonic pc', tonic, 'f0', round(float(f0), 1), 'len', round(n / SR, 2))
