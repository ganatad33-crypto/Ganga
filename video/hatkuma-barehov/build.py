import json, re, unicodedata, difflib, numpy as np, librosa
D = json.load(open('work/tx.json'))
B = json.load(open('work/beats.json'))
DUR = 176.784

def strip_nikud(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
FIN = str.maketrans('ךםןףץ', 'כמנפצ')
def norm(w): return re.sub(r"[^\w]", '', strip_nikud(w).lower()).translate(FIN)

# ---- lyrics -> lines
raw = open('lyrics.txt').read().splitlines()
sec_map = {'Intro': ('פתיח', 'INTRO'), 'Verse 1': ('בית 1', 'VERSE 1'), 'Chorus': ('פזמון', 'CHORUS'), 'Verse 2': ('בית 2', 'VERSE 2'),
           'Verse 3': ('בית 3', 'VERSE 3'), 'Break': ('שבירה', 'BREAK'), 'Bridge': ('התקווה', 'BRIDGE'), 'Final Chorus': ('פזמון אחרון', 'FINAL CHORUS')}
CENSOR = {'motherfuckers': 'motherf*ckers', 'bullshit': 'bullsh*t', 'bitch': 'B*TCH'}
lines = []; cur_sec = None; role = ''
for r in raw:
    r = r.strip()
    if not r: continue
    m = re.match(r'\[(.*)\]', r)
    if m:
        tag = m.group(1)
        for k in sec_map:
            if tag.startswith(k): cur_sec = k; role = ''; break
        else: role = tag
        continue
    txt = strip_nikud(r).replace('beh-kahp-LAHN', 'בקפלן')
    lang = 'en' if re.search(r'[a-zA-Z]', txt) and not re.search(r'[א-ת]', txt) else 'he'
    if 'Shout' in role or txt.strip() in ('Cut the bullshit!',): kind = 'shout'
    elif 'R&B' in role: kind = 'sung'
    elif cur_sec == 'Bridge': kind = 'anthem'
    elif cur_sec in ('Intro', 'Break'): kind = 'spoken'
    else: kind = 'rap'
    if txt.startswith('Cut the'): kind = 'shout'
    disp = []
    for w in txt.split():
        k = re.sub(r'[^a-z]', '', w.lower())
        if k in CENSOR: w = re.sub(k, CENSOR[k], w, flags=re.I)
        disp.append(w)
    lines.append({'sec': cur_sec, 'kind': kind, 'lang': lang, 'words': disp, 'norm': [norm(w) for w in txt.split()]})

# ---- whisper words
W = []
for s in D:
    for w in s['words']:
        if w['s'] > 171.6: continue
        n = norm(w['w'])
        if n: W.append((n, w['s'], w['e']))
L = [(li, wi, n) for li, l in enumerate(lines) for wi, n in enumerate(l['norm'])]

def sim(a, b):
    if not a or not b: return 0
    return difflib.SequenceMatcher(None, a, b).ratio()
n, m = len(L), len(W)
G = -0.45
S = np.zeros((n + 1, m + 1)); P = np.zeros((n + 1, m + 1), dtype=np.int8)
S[:, 0] = np.arange(n + 1) * G; S[0, :] = np.arange(m + 1) * G
for i in range(1, n + 1):
    a = L[i - 1][2]
    for j in range(1, m + 1):
        d = S[i - 1, j - 1] + (sim(a, W[j - 1][0]) * 2 - 1)
        u = S[i - 1, j] + G; l_ = S[i, j - 1] + G
        if d >= u and d >= l_: S[i, j] = d; P[i, j] = 0
        elif u >= l_: S[i, j] = u; P[i, j] = 1
        else: S[i, j] = l_; P[i, j] = 2
i, j = n, m; match = {}
while i > 0 and j > 0:
    if P[i, j] == 0:
        if sim(L[i - 1][2], W[j - 1][0]) >= 0.5: match[i - 1] = j - 1
        i -= 1; j -= 1
    elif P[i, j] == 1: i -= 1
    else: j -= 1
print('matched', len(match), 'of', n)

# assign times; interpolate unmatched
times = [None] * n
for k, j in match.items(): times[k] = [W[j][1], W[j][2]]
known = [k for k in range(n) if times[k]]
for k in range(n):
    if times[k]: continue
    prv = max([q for q in known if q < k], default=None); nxt = min([q for q in known if q > k], default=None)
    if prv is None: t0 = times[nxt][0] - 0.4 * (nxt - k); times[k] = [t0, t0 + 0.35]; continue
    if nxt is None: t0 = times[prv][1] + 0.35 * (k - prv); times[k] = [t0, t0 + 0.35]; continue
    a = times[prv][1]; b = times[nxt][0]; f = (k - prv) / (nxt - prv)
    t0 = a + (b - a) * f; times[k] = [t0, min(b, t0 + (b - a) / (nxt - prv))]

out_lines = []
for idx, (li, wi, _) in enumerate(L):
    if wi == 0: out_lines.append({'li': li, 'words': []})
    l = lines[li]
    out_lines[-1]['words'].append({'t': l['words'][wi], 's': round(times[idx][0], 3), 'e': round(max(times[idx][1], times[idx][0] + 0.12), 3)})
SPELL = {'כח':'כוח','כסא':'כיסא','הכסא':'הכיסא','שבכסא':'שבכיסא','בכסא':'בכיסא','צמת':'צומת','קדם':'קודם','חק':'חוק','החק':'החוק','אתך':'איתך','ישמר':'ישמור',
 'וכוח':'ויכוח','אמתי':'אמיתי','עכשו':'עכשיו','בקשתי':'ביקשתי','תכנית':'תוכנית','לשאל':'לשאול','צופיה':'צופייה','תקותנו':'תקוותנו','התקוה':'התקווה',
 'אלפים':'אלפיים','חפשי':'חופשי','ביניכם':'ביניכם','מולך':'מולך'}
def spell(w):
    core = re.sub(r'[^\u05d0-\u05ea]', '', w)
    return w.replace(core, SPELL[core]) if core in SPELL else w
OVR = {}
# gap fix: a word that 'waits' too long before the next word in its line starts late
for ol in out_lines:
    ws = ol['words']
    for q in range(len(ws) - 1):
        if ws[q + 1]['s'] - ws[q]['s'] > 1.4: ws[q]['s'] = round(ws[q + 1]['s'] - 0.45, 3); ws[q]['e'] = ws[q + 1]['s']
    for w in ws: w['t'] = spell(w['t'])
bitch = [ol for ol in out_lines if ol['words'][0]['t'] == 'B*TCH!']
for ol, t in zip(bitch, [60.62, 152.1, 170.95]):
    ol['words'][0]['s'] = t; ol['words'][0]['e'] = t + 0.5
res_lines = []
for k, ol in enumerate(out_lines):
    l = lines[ol['li']]
    s = ol['words'][0]['s']; e = ol['words'][-1]['e'] + 0.5
    nxt = out_lines[k + 1]['words'][0]['s'] if k + 1 < len(out_lines) else DUR
    if l['kind'] == 'shout': e = max(e, s + 1.0)
    e = min(e, nxt - 0.02) if nxt > s + 0.3 else e
    res_lines.append({'s': round(s - 0.08, 3), 'e': round(e, 3), 'kind': l['kind'], 'lang': l['lang'], 'sec': l['sec'], 'words': ol['words']})
# monotonic fix
for k in range(1, len(res_lines)):
    if res_lines[k]['s'] < res_lines[k - 1]['s']: print('NONMONO', k, res_lines[k]['words'][0]['t'])

sections = []
for l in res_lines:
    if not sections or sections[-1]['key'] != l['sec']:
        sections.append({'key': l['sec'], 's': 0 if not sections else l['s'], 'label': sec_map[l['sec']][0], 'en': sec_map[l['sec']][1]})
hits = sorted([l['s'] + 0.08 for l in res_lines if l['kind'] == 'shout'])
bridge = [s['s'] for s in sections if s['key'] == 'Bridge'][0]
fc = [s['s'] for s in sections if s['key'] == 'Final Chorus'][0]
bridge = [bridge - 0.3, fc - 0.3]

# ---- shots on beat grid
beats = np.array(B['beats'])
def snap(t): return float(beats[np.argmin(abs(beats - t))])
GROUP = {'2471': 'A', '7526': 'A', '3780': 'B', '8174': 'B', '3929': 'C', '7483': 'D', '9189': 'E', '9734': 'E', '9753': 'F', '9972': 'G'}
cycle = ['2471', '3780', '9189', '9753', '3929', '7526', '7483', '8174', '9734', '9972']
cut_pts = {0.0: None}
for s in sections:
    st = s['s'] if s['s'] == 0 else snap(s['s'])
    end = next((x['s'] for x in sections if x['s'] > s['s']), DUR)
    step = {'Chorus': 4, 'Final Chorus': 4, 'Bridge': 8}.get(s['key'], 8)
    bi = int(np.argmin(abs(beats - st))) if st > 0 else 0
    t = st; cut_pts[round(t, 3)] = s['key']
    while True:
        bi += step
        if bi >= len(beats) or beats[bi] >= end - 1.0: break
        cut_pts[round(float(beats[bi]), 3)] = s['key']
# force cuts on 'אנחנו' shouts
forced = {}
for l in res_lines:
    if l['kind'] == 'shout':
        t = round(l['s'] + 0.08, 3)
        for c in list(cut_pts):
            if abs(c - t) < 1.0 and c != 0.0: del cut_pts[c]
        txt = l['words'][0]['t']
        forced[t] = '7483' if 'אנחנו' in txt else ('9189' if 'Cut' in txt else '9972')
        cut_pts[t] = 'shout'
pts = sorted(cut_pts)
shots = []; ci = 0; rng = np.random.default_rng(11)
intro_seq = ['9972', '3929', '9753']; bridge_seq = ['9753', '7483', '3929', '9972', '2471']
for k, t in enumerate(pts):
    e = pts[k + 1] if k + 1 < len(pts) else DUR
    if e - t < 0.25: continue
    sec = next(s['key'] for s in reversed(sections) if s['s'] <= t + 0.01)
    prevg = GROUP[shots[-1]['img']] if shots else None
    if t in forced: img = forced[t]
    elif sec == 'Intro' and intro_seq: img = intro_seq.pop(0)
    elif sec == 'Bridge' and bridge_seq: img = bridge_seq.pop(0)
    else:
        while True:
            img = cycle[ci % len(cycle)]; ci += 1
            if GROUP[img] != prevg: break
    if prevg == GROUP[img] and t not in forced:
        img = cycle[ci % len(cycle)]; ci += 1
    s0 = rng.uniform(1.07, 1.13); s1 = s0 + rng.choice([-1, 1]) * rng.uniform(0.03, 0.06)
    s1 = min(max(s1, 1.06), 1.16)
    def mx(s): return (s - 1) * 540 / s * 0.7
    a = rng.uniform(0, 2 * np.pi)
    x0, y0 = np.cos(a) * mx(s0) * rng.uniform(0.3, 1), np.sin(a) * mx(s0) * rng.uniform(0.3, 1)
    x1, y1 = -np.cos(a) * mx(s1) * rng.uniform(0.3, 1), -np.sin(a) * mx(s1) * rng.uniform(0.3, 1)
    if t in forced: s0, s1, x0, y0, x1, y1 = 1.18, 1.08, 0, 0, 0, 0
    trans = 'fade' if sec == 'Bridge' and t > bridge[0] else ('none' if t == 0 else 'cut')
    shots.append({'s': round(t, 3), 'e': round(e, 3), 'img': img, 'kb': [round(float(v), 2) for v in (x0, y0, s0, x1, y1, s1)], 'trans': trans})
for k in range(len(shots) - 1): shots[k]['e'] = shots[k + 1]['s']
shots[-1]['e'] = DUR + 1

# ---- spectrum per frame
y, sr = librosa.load('song.mp3', sr=22050, mono=True)
hop = int(sr / 30)
M = librosa.feature.melspectrogram(y=y, sr=sr, hop_length=hop, n_fft=2048, n_mels=14, fmax=9000)
M = librosa.power_to_db(M, ref=np.max)
M = np.clip((M + 60) / 60, 0, 1) ** 1.6
nf = int(np.ceil(DUR * 30))
spec = []
alphabet = '0123456789abcdefghijklmnopqrstuvwxyz'
prev = np.zeros(14)
for f in range(nf):
    v = M[:, min(f, M.shape[1] - 1)]
    v = np.maximum(v, prev * 0.82); prev = v
    spec.append(''.join(alphabet[int(round(x * 35))] for x in v))

# strong beats: beats with top 35% strength
bs = np.array(B['beatStrength']); thr = np.quantile(bs, 0.65)
strong = [round(float(b), 3) for b, s in zip(beats, bs) if s >= thr]

# fonts
css = open('vid/src_fonts.css').read()
fonts = []
for blk in re.findall(r'@font-face\s*{[^}]*}', css):
    fam = re.search(r"font-family: '([^']+)'", blk).group(1); wt = re.search(r'font-weight: (\d+)', blk).group(1)
    fn = re.search(r'FONTDIR/([^"]+)"', blk).group(1); ur = re.search(r'unicode-range: ([^;]+);', blk).group(1)
    fonts.append([fam, wt, fn, ur])

json.dump({'duration': DUR, 'lines': res_lines, 'sections': [{k: v for k, v in s.items() if k != 'key'} for s in sections], 'shots': shots,
           'hits': hits, 'beats': [round(float(b), 3) for b in beats], 'strong': strong, 'spec': spec, 'bridge': bridge, 'fonts': fonts},
          open('vid/src/data.json', 'w'), ensure_ascii=False)
for l in res_lines: print(f"{l['s']:7.2f}-{l['e']:7.2f} {l['kind']:6} {' '.join(w['t'] for w in l['words'])}")
print('sections', [(s['label'], round(s['s'], 1)) for s in sections])
print('shots', len(shots), 'hits', len(hits), 'bridge', bridge)
