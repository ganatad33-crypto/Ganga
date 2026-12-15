import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, clamp, FONT, useSec} from './parts';

/* ------------------------------------------------------------------ */
/* Footage                                                             */
/* Source clips are 576x1024 (9:16). We show a 3:4 window of them,     */
/* cropping the blurred bars, and cover the burned-in captions /       */
/* TikTok marks with our own Hebrew label band.                        */
/* ------------------------------------------------------------------ */
const SRC_W = 576;
const SRC_H = 1024;
const WIN = 0.76; // fraction of source height shown
const TOP: Record<string, number> = {v0: 0.12, v1: 0.03, v2: 0.03, v3: 0.03};
// band covering source y 0.685..0.80 (caption + TikTok logo)
const bandFor = (src: string) => {
  const top = TOP[src] ?? 0.03;
  return {y0: (0.685 - top) / WIN, y1: Math.min(1, (0.8 - top) / WIN)};
};

export type Clip = {src: 'v0' | 'v1' | 'v2' | 'v3'; from: number; at: number; dur: number; label?: string; color?: string};

/** One clip, muted, cropped to the window, with a label band. Coordinates are in the window. */
const ClipView: React.FC<{clip: Clip; w: number; dim?: number}> = ({clip, w, dim = 0}) => {
  const {fps} = useVideoConfig();
  const s = w / SRC_W;
  const top = TOP[clip.src] ?? 0.03;
  const h = w * ((SRC_H * WIN) / SRC_W);
  const band = bandFor(clip.src);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile(`footage/${clip.src}.mp4`)}
        muted
        trimBefore={Math.round(clip.from * fps)}
        style={{position: 'absolute', left: 0, top: -top * SRC_H * s, width: w, height: SRC_H * s}}
      />
      {dim > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(10,20,50,${dim})`}} />}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: band.y0 * h,
          height: (band.y1 - band.y0) * h + 2,
          background: clip.color ?? C.orange,
          borderTop: `5px solid ${C.ink}`,
          borderBottom: band.y1 >= 1 ? 'none' : `5px solid ${C.ink}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: Math.round(w / 11),
          color: 'white',
          direction: 'rtl',
          WebkitTextStroke: `${Math.max(2, w / 160)}px ${C.ink}`,
          paintOrder: 'stroke fill',
        }}
      >
        {clip.label ?? '🏀'}
      </div>
    </div>
  );
};

/** A framed "TV" window that plays a list of clips one after another (times are scene-local seconds). */
export const FootFrame: React.FC<{
  clips: Clip[];
  x: number;
  y: number;
  w: number;
  tilt?: number;
  enterAt?: number;
  children?: React.ReactNode; // doodle overlay, in window coords
  dim?: number;
}> = ({clips, x, y, w, tilt = -2, enterAt = 0, children, dim}) => {
  const {fps} = useVideoConfig();
  const t = useSec();
  const h = w * ((SRC_H * WIN) / SRC_W);
  const k = interpolate(t, [enterAt, enterAt + 0.45], [0, 1], {...clamp});
  const ease = 1 - Math.pow(1 - k, 3);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `perspective(1800px) translateX(${(1 - ease) * -900}px) rotateY(${(1 - ease) * 75 + 9 + Math.sin(t * 0.9) * 3}deg) rotateX(${Math.sin(t * 0.7 + 1) * 2}deg) rotate(${tilt * ease}deg)`,
        borderRadius: 34,
        border: `9px solid ${C.ink}`,
        boxShadow: `0 10px 0 ${C.ink}, 0 20px 0 ${C.ink}, 0 50px 60px rgba(0,0,0,0.45)`,
        overflow: 'hidden',
        background: '#000',
      }}
    >
      {clips.map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * fps)} durationInFrames={Math.round(c.dur * fps)} layout="none">
          <ClipView clip={c} w={w} dim={dim} />
        </Sequence>
      ))}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 35%)', pointerEvents: 'none'}} />
      <svg viewBox={`0 0 100 ${(100 * h) / w}`} width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {children}
      </svg>
    </div>
  );
};

/** Three clips side by side filling the 16:9 screen. */
export const Triptych: React.FC<{clips: [Clip, Clip, Clip]; dim?: number}> = ({clips, dim = 0}) => {
  const w = 600;
  const gap = 24;
  const total = w * 3 + gap * 2;
  const h = w * ((SRC_H * WIN) / SRC_W);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #2A3550 0%, ${C.ink} 75%)`, perspective: 1700}}>
      {clips.map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: (1920 - total) / 2 + i * (w + gap),
            top: (1080 - h) / 2,
            width: w,
            height: h,
            overflow: 'hidden',
            borderRadius: 24,
            transform: i === 1 ? 'translateZ(60px)' : `rotateY(${i === 0 ? 22 : -22}deg)`,
            transformOrigin: i === 0 ? '100% 50%' : i === 2 ? '0% 50%' : '50% 50%',
            boxShadow: '0 30px 50px rgba(0,0,0,0.6)',
          }}
        >
          <Sequence from={0} layout="none">
            <ClipView clip={{...c, at: 0}} w={w} dim={dim} />
          </Sequence>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Hand-drawn doodles (inside a FootFrame SVG, units: width = 100)     */
/* ------------------------------------------------------------------ */
const jitter = (frame: number, seed: number, amt = 0.35) => Math.sin(Math.floor(frame / 4) * 12.9898 + seed * 78.233) * amt;

export const DrawPath: React.FC<{d: string; at: number; dur?: number; color?: string; width?: number; until?: number; seed?: number}> = ({
  d,
  at,
  dur = 0.5,
  color = 'white',
  width = 1.6,
  until = 999,
  seed = 1,
}) => {
  const frame = useCurrentFrame();
  const t = useSec();
  if (t < at || t > until) return null;
  const p = interpolate(t, [at, at + dur], [0, 1], clamp);
  const j = jitter(frame, seed);
  return (
    <g transform={`translate(${j} ${-j})`}>
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={C.ink} strokeWidth={width + 1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const DoodleCircle: React.FC<{cx: number; cy: number; r: number; at: number; until?: number; color?: string}> = ({cx, cy, r, at, until, color = C.yellow}) => (
  <DrawPath
    d={`M${cx + r} ${cy} A${r} ${r * 0.9} 0 1 1 ${cx + r * 0.95} ${cy - r * 0.3} L${cx + r * 1.15} ${cy - r * 0.45}`}
    at={at}
    until={until}
    color={color}
    width={1.8}
  />
);

export const DoodleArrow: React.FC<{x1: number; y1: number; x2: number; y2: number; bend?: number; at: number; until?: number; color?: string}> = ({
  x1,
  y1,
  x2,
  y2,
  bend = -15,
  at,
  until,
  color = 'white',
}) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + bend;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const a1 = ang + Math.PI * 0.8;
  const a2 = ang - Math.PI * 0.8;
  const L = 5;
  return (
    <>
      <DrawPath d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} at={at} dur={0.45} until={until} color={color} width={1.7} />
      <DrawPath
        d={`M${x2 + Math.cos(a1) * L} ${y2 + Math.sin(a1) * L} L${x2} ${y2} L${x2 + Math.cos(a2) * L} ${y2 + Math.sin(a2) * L}`}
        at={at + 0.42}
        dur={0.15}
        until={until}
        color={color}
        width={1.7}
      />
    </>
  );
};

export const DoodleStars: React.FC<{x: number; y: number; at: number; until?: number}> = ({x, y, at, until = 999}) => {
  const t = useSec();
  if (t < at || t > until) return null;
  const k = interpolate(t, [at, at + 0.3], [0, 1], clamp);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${t * 60})`}>
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={i} transform={`rotate(${a}) translate(0 -9)`}>
          <path d="M0 -2.5 L0.8 -0.8 L2.5 0 L0.8 0.8 L0 2.5 L-0.8 0.8 L-2.5 0 L-0.8 -0.8Z" fill={C.yellow} stroke={C.ink} strokeWidth="0.5" />
        </g>
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Stick figures (line people)                                         */
/* ------------------------------------------------------------------ */
export type Pose = 'stand' | 'dribble' | 'shoot' | 'jump' | 'pass' | 'catch' | 'block' | 'run' | 'cheer' | 'facepalm';

type Joints = {lArm: [number, number, number, number]; rArm: [number, number, number, number]; lLeg: [number, number, number, number]; rLeg: [number, number, number, number]; lift: number; ball?: [number, number] | null};

const poseAt = (pose: Pose, t: number): Joints => {
  const s = Math.sin(t * 10);
  const c = Math.cos(t * 10);
  switch (pose) {
    case 'dribble': {
      const by = 70 + Math.abs(Math.sin(t * 7.5)) * 55; // ball up/down
      return {lArm: [-18, 20, -26, 40], rArm: [22, 30, 34, by - 14], lLeg: [-12, 68, -18, 100], rLeg: [12, 68, 20, 100], lift: 0, ball: [36, by]};
    }
    case 'shoot': {
      const k = (Math.sin(t * 3) + 1) / 2;
      return {lArm: [-10, -6, -4, -30 - 10 * k], rArm: [10, -6, 6, -34 - 10 * k], lLeg: [-10, 72, -12, 100], rLeg: [10, 72, 12, 100], lift: -8 * k, ball: [2, -44 - 12 * k]};
    }
    case 'jump': {
      const k = Math.abs(Math.sin(t * 4));
      return {lArm: [-22, -10, -30, -34], rArm: [22, -10, 30, -34], lLeg: [-12, 64, -22, 88], rLeg: [12, 64, 22, 88], lift: -30 * k, ball: null};
    }
    case 'block':
      return {lArm: [-8, -14, -4, -42], rArm: [14, -14, 22, -44], lLeg: [-12, 68, -16, 98], rLeg: [12, 68, 18, 96], lift: -14 * Math.abs(Math.sin(t * 4)), ball: null};
    case 'pass':
      return {lArm: [16, 18, 36 + 6 * s, 18], rArm: [16, 26, 36 + 6 * s, 26], lLeg: [-12, 68, -20, 100], rLeg: [12, 68, 18, 100], lift: 0, ball: null};
    case 'catch':
      return {lArm: [-16, 18, -36, 14], rArm: [-16, 26, -36, 24], lLeg: [-12, 68, -18, 100], rLeg: [12, 68, 20, 100], lift: 0, ball: null};
    case 'run':
      return {lArm: [-14 * s, 24, -26 * s, 44], rArm: [14 * s, 24, 26 * s, 44], lLeg: [-16 * s, 74, -22 * s, 100], rLeg: [16 * s, 74, 22 * s, 100], lift: -4 * Math.abs(c), ball: null};
    case 'cheer':
      return {lArm: [-20, 0, -28 + 4 * s, -26], rArm: [20, 0, 28 - 4 * s, -26], lLeg: [-12, 68, -18, 100], rLeg: [12, 68, 18, 100], lift: -10 * Math.abs(s), ball: null};
    case 'facepalm':
      return {lArm: [-18, 26, -22, 46], rArm: [16, 8, 2, -26], lLeg: [-12, 68, -16, 100], rLeg: [12, 68, 16, 100], lift: 0, ball: null};
    default:
      return {lArm: [-18, 22, -24, 44], rArm: [18, 22, 24, 44], lLeg: [-12, 68, -16, 100], rLeg: [12, 68, 16, 100], lift: 0, ball: null};
  }
};

/** A stick figure in its own SVG. `size` = height in px. */
export const Stick: React.FC<{pose: Pose; size?: number; color?: string; seed?: number; flip?: boolean; ball?: boolean; face?: 'happy' | 'wow' | 'sad'}> = ({
  pose,
  size = 260,
  color = C.ink,
  seed = 0,
  flip = false,
  ball = true,
  face = 'happy',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps + seed;
  const j = poseAt(pose, t);
  const sw = 7;
  const wob = (n: number) => jitter(frame, n + seed * 3, 0.9);
  const shoulder = 12;
  const hip = 62;
  const limb = (a: [number, number, number, number], sx: number, sy: number, n: number) =>
    `M${sx} ${sy} L${a[0] + wob(n)} ${a[1] + wob(n + 1)} L${a[2] + wob(n + 2)} ${a[3] + wob(n + 3)}`;
  return (
    <svg width={size * 0.8} height={size} viewBox="-60 -80 120 190" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <ellipse cx="0" cy="104" rx="32" ry="6" fill="rgba(0,0,0,0.28)" />
      <g transform={`translate(0 ${j.lift})`} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx={wob(9) * 0.5} cy={-14} r={17} fill="white" />
        {face === 'wow' ? (
          <circle cx="0" cy="-8" r="3.5" fill={color} strokeWidth="2" />
        ) : (
          <path d={face === 'sad' ? 'M-6 -4 Q0 -9 6 -4' : 'M-7 -9 Q0 -1 7 -9'} strokeWidth="3.5" />
        )}
        <circle cx="-6" cy="-18" r="1.8" fill={color} strokeWidth="2" />
        <circle cx="6" cy="-18" r="1.8" fill={color} strokeWidth="2" />
        <path d={`M0 3 L${wob(4) * 0.4} ${hip}`} />
        <path d={limb(j.lArm, 0, shoulder, 10)} />
        <path d={limb(j.rArm, 0, shoulder, 20)} />
        <path d={limb(j.lLeg, 0, hip, 30)} />
        <path d={limb(j.rLeg, 0, hip, 40)} />
        {ball && j.ball && (
          <g transform={`translate(${j.ball[0]} ${j.ball[1]})`} strokeWidth="3">
            <circle r="11" fill={C.orange} stroke={color} />
            <path d="M-11 0 H11 M0 -11 V11" stroke={color} strokeWidth="2" />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Two stick figures passing a ball between them */
export const StickPass: React.FC<{size?: number; color?: string}> = ({size = 220, color = C.ink}) => {
  const t = useSec();
  const p = (t * 0.9) % 1;
  const dir = Math.floor(t * 0.9) % 2 === 0;
  const x = dir ? p : 1 - p;
  return (
    <div style={{position: 'relative', width: size * 2.6, height: size}}>
      <div style={{position: 'absolute', right: 0, top: 0}}>
        <Stick pose={dir ? 'catch' : 'pass'} size={size} color={color} flip ball={false} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 0}}>
        <Stick pose={dir ? 'pass' : 'catch'} size={size} color={color} seed={1} ball={false} />
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={size * 2.6} height={size}>
        <circle cx={size * 0.55 + x * size * 1.5} cy={size * 0.47 - Math.sin(x * Math.PI) * size * 0.35} r={size * 0.07} fill={C.orange} stroke={color} strokeWidth="4" />
      </svg>
    </div>
  );
};
