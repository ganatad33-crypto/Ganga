import React, {useState} from 'react';
import {
  AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, spring,
  continueRender, delayRender, Easing, random,
} from 'remotion';
import data from './data.json';
import cardsData from './cards.json';
const TOTAL = cardsData.end;
const TAIL0 = cardsData.start;

const FPS = 30;
const W = 1080;
const IMG_TOP = 250;
const IMG_SIZE = 1080;
const LYR_TOP = IMG_TOP + IMG_SIZE + 18; // 1348
const BLUE = '#2F6BFF';
const RED = '#FF2E3B';
const YEL = '#FFD60A';

type Word = {t: string; s: number; e: number};
type Line = {s: number; e: number; kind: string; lang: string; words: Word[]};
type Shot = {s: number; e: number; img: string; kb: number[]; trans: string};
const lines = data.lines as Line[];
const shots0 = data.shots as Shot[];
const shots: Shot[] = [
  ...shots0.slice(0, -1),
  {...shots0[shots0.length - 1], e: TAIL0},
  ...(cardsData.cards as any[]).filter((c) => c.s >= TAIL0 - 0.01).map((c, i) => ({s: c.s - 0.4, e: c.s - 0.4 + (c.e - c.s), img: c.img, trans: 'fade',
    kb: c.kind === 'final' ? [0, 0, 1.03, 0, 0, 1.09] : [i % 2 ? -12 : 12, 0, 1.06, i % 2 ? 12 : -12, 0, 1.11]})),
];
shots[shots.length - 1].e = TOTAL + 1;
const sections = [...(data.sections as {s: number; label: string; en: string}[]), {s: TAIL0 - 0.4, label: 'תופעת העדר', en: 'THE HERD'}];
const hits = data.hits as number[];
const beats = data.beats as number[];
const strong = data.strong as number[];
const spec = data.spec as string[];
const bridge = data.bridge as number[]; // [start,end]

// ---------- fonts ----------
const FONT_FILES = data.fonts as string[][];
let fontsLoaded = false;
const useFonts = () => {
  const [handle] = useState(() => (fontsLoaded ? null : delayRender('fonts')));
  if (handle !== null && !fontsLoaded) {
    fontsLoaded = true;
    Promise.all(
      FONT_FILES.map(([fam, weight, file, unicodeRange]) => {
        const ff = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight, unicodeRange});
        return ff.load().then((f) => (document.fonts as any).add(f));
      }),
    ).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }
};

// ---------- helpers ----------
const lastBefore = (arr: number[], t: number) => {
  let lo = 0, hi = arr.length - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
};
const pulseAt = (arr: number[], t: number, decay: number) => {
  const i = lastBefore(arr, t);
  if (i < 0) return 0;
  return Math.exp(-(t - arr[i]) / decay);
};
const inBridge = (t: number) => t >= bridge[0] && t < bridge[1];
const bridgeAmt = (t: number) =>
  interpolate(t, [bridge[0] - 1, bridge[0] + 1.5, bridge[1] - 1.5, bridge[1]], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------- background ----------
const Background: React.FC<{t: number; shot: Shot}> = ({t, shot}) => {
  const drift = Math.sin(t * 0.15) * 40;
  const b = bridgeAmt(t);
  return (
    <AbsoluteFill style={{background: '#05070d'}}>
      <Img src={staticFile('img/' + shot.img + '.png')} style={{
        position: 'absolute', height: 2100, width: 2100, left: (W - 2100) / 2 + drift, top: -90,
        objectFit: 'cover', filter: `blur(38px) brightness(${0.38 + 0.1 * b}) saturate(1.4)`,
      }} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,7,13,0.85) 0%, rgba(5,7,13,0.25) 18%, rgba(5,7,13,0.25) 62%, rgba(5,7,13,0.92) 82%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 120%, rgba(255,170,60,${0.28 * b}) 0%, transparent 60%)`}} />
    </AbsoluteFill>
  );
};

// ---------- one image with Ken Burns ----------
const KBImage: React.FC<{shot: Shot; t: number; extra?: React.CSSProperties; filter?: string}> = ({shot, t, extra, filter}) => {
  const p = interpolate(t, [shot.s, shot.e], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  const [x0, y0, s0, x1, y1, s1] = shot.kb;
  const s = s0 + (s1 - s0) * p;
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p;
  return (
    <Img src={staticFile('img/' + shot.img + '.png')} style={{
      position: 'absolute', width: IMG_SIZE, height: IMG_SIZE, left: 0, top: 0,
      transform: `scale(${s}) translate(${x}px, ${y}px)`, transformOrigin: '50% 50%', filter, ...extra,
    }} />
  );
};

// ---------- image stage with effects ----------
const Stage: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const idx = Math.max(0, shots.findIndex((s) => t >= s.s && t < s.e));
  const shot = shots[idx];
  const prev = idx > 0 ? shots[idx - 1] : null;
  const since = t - shot.s;
  const b = bridgeAmt(t);

  // beat pulse + cut punch
  const calm = t >= TAIL0 - 0.4 ? 0 : 1;
  const beatP = pulseAt(beats, t, 0.12) * (1 - b) * calm;
  const strongP = pulseAt(strong, t, 0.18) * (1 - b) * calm;
  const punch = shot.trans === 'cut' ? interpolate(since, [0, 0.35], [0.07, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}) : 0;
  const scale = 1 + 0.012 * beatP + 0.02 * strongP + punch;

  // hits: shake + rgb split + flash
  const hitP = pulseAt(hits, t, 0.22);
  const sx = (random('x' + frame) - 0.5) * 34 * hitP;
  const sy = (random('y' + frame) - 0.5) * 34 * hitP;
  const rgb = 14 * hitP + 4 * strongP;
  const flash = shot.trans === 'cut' ? interpolate(since, [0, 0.2], [0.55, 0], {extrapolateRight: 'clamp'}) : 0;
  const hitFlash = 0.35 * Math.max(0, hitP - 0.6) / 0.4;

  // crossfade for 'fade' shots
  const fadeIn = shot.trans === 'fade' ? interpolate(since, [0, calm ? 1.0 : 0.5], [0, 1], {extrapolateRight: 'clamp'}) : 1;

  const grade = `saturate(${1.12 - 0.1 * b}) contrast(1.08) sepia(${0.25 * b}) brightness(${1 + 0.06 * strongP})`;
  const grain = Math.floor(frame / 2) % 6;
  const scanY = ((t * 160) % (IMG_SIZE + 200)) - 100;

  return (
    <div style={{position: 'absolute', left: 0, top: IMG_TOP, width: IMG_SIZE, height: IMG_SIZE, overflow: 'hidden',
      boxShadow: `0 0 0 3px rgba(255,255,255,0.10), 0 30px 90px rgba(0,0,0,0.7), 0 0 ${40 + 60 * strongP}px rgba(47,107,255,${0.25 + 0.3 * strongP})`}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${sx}px, ${sy}px) scale(${scale})`}}>
        {prev && fadeIn < 1 ? <KBImage shot={prev} t={t} filter={grade} /> : null}
        <KBImage shot={shot} t={t} filter={grade} extra={{opacity: fadeIn}} />
        {rgb > 1.5 ? (
          <>
            <KBImage shot={shot} t={t} extra={{mixBlendMode: 'screen', opacity: 0.55, marginLeft: rgb}} filter="url(#red)" />
            <KBImage shot={shot} t={t} extra={{mixBlendMode: 'screen', opacity: 0.55, marginLeft: -rgb}} filter="url(#cyan)" />
          </>
        ) : null}
      </div>
      {/* tail dim */}
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: calm ? 0 : 0.22}} />
      {/* vignette */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      {/* light leak */}
      <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.18 + 0.35 * b,
        background: `radial-gradient(circle at ${50 + 45 * Math.sin(t * 0.37)}% ${30 + 25 * Math.cos(t * 0.23)}%, rgba(255,150,60,0.9) 0%, rgba(255,80,40,0.25) 25%, transparent 55%)`}} />
      {/* grain */}
      <Img src={staticFile(`grain${grain}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.22}} />
      {/* scanline (subtle) */}
      <div style={{position: 'absolute', left: 0, right: 0, top: scanY, height: 120, opacity: 0.07 * (1 - b),
        background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.9), transparent)'}} />
      {/* flash */}
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: Math.min(0.8, flash + hitFlash)}} />
      {/* corner brackets */}
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], i) => (
        <div key={i} style={{position: 'absolute', width: 54, height: 54,
          left: cx ? undefined : 22, right: cx ? 22 : undefined, top: cy ? undefined : 22, bottom: cy ? 22 : undefined,
          borderColor: 'rgba(255,255,255,0.75)', borderStyle: 'solid', borderWidth: 0,
          borderTopWidth: cy ? 0 : 4, borderBottomWidth: cy ? 4 : 0, borderLeftWidth: cx ? 0 : 4, borderRightWidth: cx ? 4 : 0, opacity: 0.0}} />
      ))}
    </div>
  );
};

// ---------- header ----------
const Header: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const enter = spring({frame, fps: FPS, config: {damping: 14}});
  const si = Math.max(0, lastBefore(sections.map((s) => s.s), t));
  const sec = sections[si];
  const secAge = t - sec.s;
  const secIn = spring({frame: Math.round(secAge * FPS), fps: FPS, config: {damping: 13, stiffness: 140}});
  const blink = Math.floor(t * 2) % 2 === 0 ? 1 : 0.25;
  const mm = Math.floor(t / 60), ss = Math.floor(t % 60);
  return (
    <div style={{position: 'absolute', top: 92, left: 40, right: 40, height: 140, direction: 'ltr'}}>
      {/* LIVE badge */}
      <div style={{position: 'absolute', left: 0, top: 18, display: 'flex', alignItems: 'center', gap: 10,
        transform: `translateX(${(1 - enter) * -300}px)`}}>
        <div style={{background: RED, color: '#fff', fontFamily: 'Bebas Neue', fontSize: 36, padding: '4px 14px 0', letterSpacing: 2, borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8}}>
          <span style={{width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: blink, display: 'inline-block', marginTop: -4}} />LIVE
        </div>
        <div style={{color: 'rgba(255,255,255,0.8)', fontFamily: 'Bebas Neue', fontSize: 36, letterSpacing: 2, paddingTop: 4}}>
          {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>
      </div>
      {/* title */}
      <div style={{position: 'absolute', right: 0, top: 0, textAlign: 'right', transform: `translateX(${(1 - enter) * 400}px)`}}>
        <div style={{fontFamily: 'Secular One', fontSize: 62, color: '#fff', lineHeight: 1, direction: 'rtl', textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>התקומה ברחוב</div>
        <div style={{display: 'inline-block', marginTop: 8, background: BLUE, color: '#fff', fontFamily: 'Bebas Neue', fontSize: 30, letterSpacing: 8, padding: '3px 12px 0'}}>THE STREET</div>
      </div>
      {/* section label */}
      <div style={{position: 'absolute', left: 0, top: 84, overflow: 'hidden', height: 52}}>
        <div style={{transform: `translateY(${(1 - secIn) * 60}px)`, opacity: secIn, display: 'flex', gap: 12, alignItems: 'center'}}>
          <div style={{width: 6, height: 34, background: YEL}} />
          <div style={{fontFamily: 'Secular One', color: '#fff', fontSize: 34, direction: 'rtl'}}>{sec.label}</div>
          <div style={{fontFamily: 'Bebas Neue', color: 'rgba(255,255,255,0.55)', fontSize: 30, letterSpacing: 4, paddingTop: 4}}>{sec.en}</div>
        </div>
      </div>
    </div>
  );
};

// ---------- progress bar ----------
const Progress: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', top: IMG_TOP - 8, left: 0, width: W, height: 6, background: 'rgba(255,255,255,0.15)'}}>
    <div style={{width: `${(t / TOTAL) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${BLUE}, #fff)`, boxShadow: `0 0 14px ${BLUE}`}} />
  </div>
);

// ---------- equalizer strip under image ----------
const EQ: React.FC<{frame: number; t: number}> = ({frame, t}) => {
  const row = frame < spec.length ? spec[frame] : '';
  const fadeOut = frame < spec.length ? 1 : 0;
  const vals = fadeOut ? row.split('').map((c) => parseInt(c, 36) / 35)
    : Array.from({length: 14}, (_, i) => 0.06 + 0.05 * (1 + Math.sin(t * 1.3 + i * 0.7)));
  const n = vals.length;
  const mirrored = [...vals.slice().reverse(), ...vals];
  const bw = W / mirrored.length;
  const b = bridgeAmt(t);
  return (
    <div style={{position: 'absolute', top: IMG_TOP + IMG_SIZE, left: 0, width: W, height: 70, display: 'flex', alignItems: 'flex-start'}}>
      {mirrored.map((v, i) => (
        <div key={i} style={{width: bw - 3, marginRight: 3, height: 4 + v * 60,
          background: i % 2 ? `rgba(255,255,255,${0.35 + 0.4 * v})` : (b > 0.5 ? `rgba(255,190,90,${0.4 + 0.5 * v})` : `rgba(47,107,255,${0.45 + 0.5 * v})`),
          borderBottomLeftRadius: 4, borderBottomRightRadius: 4}} />
      ))}
      {n === 0 ? null : null}
    </div>
  );
};

// ---------- lyrics ----------
const LyricLine: React.FC<{line: Line; t: number}> = ({line, t}) => {
  const age = t - line.s;
  const left = line.e - t;
  const inP = spring({frame: Math.round(age * FPS), fps: FPS, config: {damping: 15, stiffness: 160}});
  const outP = interpolate(left, [-0.25, 0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const he = line.lang === 'he';
  const isShout = line.kind === 'shout';
  const sung = line.kind === 'sung' || line.kind === 'anthem';
  const fam = he ? 'Secular One' : 'Bebas Neue';
  const nChars = line.words.reduce((a, w) => a + w.t.length + 1, 0);

  if (isShout) {
    const pop = spring({frame: Math.round(age * FPS), fps: FPS, config: {damping: 9, stiffness: 220, mass: 0.6}});
    const sc = Math.max(0.92, 1 + 0.9 * (1 - pop));
    const txt = line.words.map((w) => w.t).join(' ');
    const size = he ? (txt.length < 8 ? 150 : 110) : (txt.length < 8 ? 170 : 120);
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: outP * Math.min(1, pop * 2)}}>
        <div style={{fontFamily: fam, fontSize: size, color: '#fff', direction: he ? 'rtl' : 'ltr', transform: `scale(${sc}) rotate(${-3 + 6 * random(line.s)}deg)`,
          background: RED, padding: he ? '0 34px 8px' : '10px 34px 0', lineHeight: 1.05, letterSpacing: he ? 0 : 4,
          boxShadow: `0 0 60px rgba(255,46,59,0.6), 10px 10px 0 rgba(0,0,0,0.5)`}}>{txt}</div>
      </div>
    );
  }

  const size = nChars > 34 ? 52 : nChars > 24 ? 60 : 70;
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 0, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: inP * outP, transform: `translateY(${(1 - inP) * 40 - (1 - outP) * 30}px)`}}>
      <div style={{direction: he ? 'rtl' : 'ltr', textAlign: 'center', fontFamily: fam, fontSize: he ? size : size * 1.15, lineHeight: 1.25,
        letterSpacing: he ? 0 : 3, maxWidth: 1000}}>
        {line.words.map((w, i) => {
          const wp = interpolate(t, [w.s - 0.05, w.s + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const active = t >= w.s && t < w.e + 0.05;
          const pop = active ? interpolate(t - w.s, [0, 0.08, 0.25], [1, 1.12, 1.04], {extrapolateRight: 'clamp'}) : 1;
          const col = sung ? (active ? '#FFE3A3' : wp > 0 ? '#fff' : 'rgba(255,255,255,0.38)')
            : (active ? YEL : wp > 0 ? '#fff' : 'rgba(255,255,255,0.38)');
          return (
            <span key={i} style={{display: 'inline-block', margin: '0 0.14em', color: col, transform: `scale(${pop}) translateY(${(1 - wp) * 6}px)`,
              textShadow: active ? `0 0 26px ${sung ? 'rgba(255,190,90,0.9)' : 'rgba(255,214,10,0.75)'}, 0 4px 14px rgba(0,0,0,0.8)` : '0 4px 14px rgba(0,0,0,0.85)'}}>{w.t}</span>
          );
        })}
      </div>
    </div>
  );
};

const Lyrics: React.FC<{t: number}> = ({t}) => {
  const vis = lines.filter((l) => t >= l.s - 0.05 && t < l.e + 0.25);
  return (
    <div style={{position: 'absolute', top: LYR_TOP + 40, left: 0, width: W, height: 230, overflow: 'hidden'}}>
      {vis.slice(-1).map((l, i) => <LyricLine key={l.s + '-' + i} line={l} t={t} />)}
    </div>
  );
};

// ---------- intro hook overlay (outside image, top) ----------
const HookCard: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const first = lines[0].s;
  const end0 = 1e9;
  const isStart = t < first - 0.1;
  const isEnd = t >= end0;
  if (!isStart && !isEnd) return null;
  const age = isStart ? t : t - end0;
  const out = isStart ? interpolate(t, [first - 0.45, first - 0.1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const a = spring({frame: Math.round(age * FPS) + 8, fps: FPS, config: {damping: 12, stiffness: 170}});
  const b = spring({frame: Math.round(age * FPS) + 3, fps: FPS, config: {damping: 10, stiffness: 200}});
  const top = 'למה בשליש מהפעמים';
  const bot = 'אנחנו הולכים אחרי העדר?';
  return (
    <div style={{position: 'absolute', top: LYR_TOP + 30, left: 0, width: W, height: 250, opacity: out, direction: 'rtl', textAlign: 'center'}}>
      <div style={{fontFamily: 'Secular One', fontSize: 64, color: '#fff', transform: `translateY(${(1 - a) * 50}px)`, opacity: a, textShadow: '0 4px 18px rgba(0,0,0,0.8)'}}>{top}</div>
      <div style={{display: 'inline-block', marginTop: 10, fontFamily: 'Secular One', fontSize: 70, color: '#fff', background: isStart ? RED : BLUE, padding: '0 28px 6px',
        transform: `scale(${Math.max(0.92, 1 + 0.25 * (1 - b))}) rotate(-2deg)`, opacity: Math.min(1, 0.4 + b), boxShadow: '10px 10px 0 rgba(0,0,0,0.5)'}}>{bot}</div>
    </div>
  );
};

const KeyText: React.FC<{text: string; k: string; pop: number}> = ({text, k, pop}) => {
  const i = k ? text.indexOf(k) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span style={{display: 'inline-block', color: YEL, fontSize: '1.9em', lineHeight: 1, direction: 'ltr', unicodeBidi: 'isolate',
        transform: `scale(${pop})`, textShadow: '0 0 30px rgba(255,214,10,0.45)'}}>{k}</span>
      {text.slice(i + k.length)}
    </>
  );
};

const Cards: React.FC<{t: number}> = ({t}) => {
  const c = (cardsData.cards as any[]).find((x) => t >= x.s - 0.35 && t < x.e - 0.05);
  if (!c) return null;
  const age = t - (c.s - 0.35);
  const inP = spring({frame: Math.round(age * FPS), fps: FPS, config: {damping: 16, stiffness: 150}});
  const isLast = c === cardsData.cards[cardsData.cards.length - 1];
  const outP = isLast ? 1 : interpolate(t, [c.e - 0.4, c.e - 0.05], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pop = spring({frame: Math.round((age - 0.35) * FPS), fps: FPS, config: {damping: 9, stiffness: 180}});
  const box: React.CSSProperties = {background: 'rgba(6,8,14,0.80)', borderRadius: 28, border: '1px solid rgba(255,255,255,0.12)',
    borderRight: `10px solid ${YEL}`, padding: '50px 56px 40px', width: 920, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', direction: 'rtl', textAlign: 'right'};
  const wrap: React.CSSProperties = {position: 'absolute', left: 0, top: IMG_TOP, width: W, height: IMG_SIZE, display: 'flex', alignItems: 'center', justifyContent: 'center',
    opacity: inP * outP, transform: `translateY(${(1 - inP) * 40}px) scale(${0.95 + 0.05 * inP})`};
  const total = cardsData.cards.length - 1;
  if (c.kind === 'final') {
    const ln = (k: number) => spring({frame: Math.round((age - 0.3 - k * 0.55) * FPS), fps: FPS, config: {damping: 14, stiffness: 150}});
    return (
      <div style={wrap}>
        <div style={{...box, textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.12)', borderBottom: `10px solid ${YEL}`}}>
          {c.lines.map((l: string, k: number) => {
            const p = ln(k);
            const last = k === c.lines.length - 1;
            return (
              <div key={k} style={{fontFamily: 'Heebo', fontWeight: 900, color: last ? YEL : '#fff', fontSize: last ? 150 : k === 2 ? 66 : 54, lineHeight: last ? 1.1 : 1.35,
                marginTop: last ? 14 : 0, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 30}px) scale(${last ? Math.max(0.9, 1 + 0.6 * (1 - p)) : 1})`,
                textShadow: last ? '0 0 40px rgba(255,214,10,0.5)' : 'none'}}>{l}</div>
            );
          })}
        </div>
      </div>
    );
  }
  const len = c.body.length;
  const size = len > 150 ? 44 : len > 95 ? 50 : 58;
  return (
    <div style={wrap}>
      <div style={box}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22}}>
          <div style={{fontFamily: 'Heebo', fontWeight: 800, fontSize: 32, color: YEL}}>{c.kicker}</div>
          <div style={{display: 'flex', gap: 8, direction: 'rtl'}}>
            {Array.from({length: total}, (_, i) => (
              <div key={i} style={{width: i + 1 === c.n ? 30 : 10, height: 10, borderRadius: 5, background: i + 1 <= c.n ? YEL : 'rgba(255,255,255,0.25)'}} />
            ))}
          </div>
        </div>
        <div style={{fontFamily: 'Heebo', fontWeight: 900, fontSize: size, color: '#fff', lineHeight: 1.38}}>
          <KeyText text={c.body} k={c.key} pop={Math.max(0.9, 1 + 0.5 * (1 - pop))} />
        </div>
        <div style={{fontFamily: 'Heebo', fontWeight: 400, fontSize: 24, color: 'rgba(255,255,255,0.6)', marginTop: 28, direction: 'rtl'}}>{c.source}</div>
      </div>
    </div>
  );
};

const Disclaimer: React.FC<{t: number}> = ({t}) => {
  const T1 = 0.4, T2 = 12.4;
  if (t < T1 - 0.1 || t > T2 + 0.5) return null;
  const inP = spring({frame: Math.round((t - T1) * FPS), fps: FPS, config: {damping: 18, stiffness: 140}});
  const out = interpolate(t, [T2, T2 + 0.4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: IMG_TOP + IMG_SIZE, left: 0, width: W, height: 66, background: 'rgba(5,7,13,0.96)',
      borderTop: `3px solid ${RED}`, display: 'flex', alignItems: 'center', direction: 'rtl', overflow: 'hidden', opacity: out,
      transform: `translateY(${(1 - inP) * -20}px)`, clipPath: `inset(0 0 0 ${(1 - inP) * 100}%)`}}>
      <div style={{background: RED, color: '#fff', fontFamily: 'Heebo', fontWeight: 900, fontSize: 28, height: '100%', display: 'flex', alignItems: 'center', padding: '0 22px', flexShrink: 0}}>הבהרה</div>
      <div style={{fontFamily: 'Heebo', fontWeight: 800, fontSize: 30, color: '#fff', padding: '0 18px', whiteSpace: 'nowrap'}}>
        {data.disclaimer}
      </div>
    </div>
  );
};

const Credit: React.FC<{t: number}> = ({t}) => {
  const o = interpolate(t, [TOTAL - 4.5, TOTAL - 3.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: LYR_TOP + 250, width: W, textAlign: 'center', opacity: o * 0.6, fontFamily: 'Heebo', fontWeight: 400, fontSize: 26, color: '#fff', direction: 'ltr', letterSpacing: 2}}>
      AI · Dreamina + Suno
    </div>
  );
};

export const Main: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idx = Math.max(0, shots.findIndex((s) => t >= s.s && t < s.e));
  return (
    <AbsoluteFill style={{background: '#05070d'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id="red"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="cyan"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      <Audio src={staticFile('song_ext.wav')} />
      <Background t={t} shot={shots[idx]} />
      <Header t={t} frame={frame} />
      <Progress t={t} />
      <Stage t={t} frame={frame} />
      <EQ frame={frame} t={t} />
      <Disclaimer t={t} />
      <Lyrics t={t} />
      <HookCard t={t} frame={frame} />
      <Cards t={t} />
      <Credit t={t} />
    </AbsoluteFill>
  );
};
