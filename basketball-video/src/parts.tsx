import React from 'react';
import {interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const C = {
  orange: '#FF7A1A',
  orangeDark: '#D9530B',
  blue: '#1E3A8A',
  sky: '#38BDF8',
  yellow: '#FFD23F',
  pink: '#FF5DA2',
  green: '#22C55E',
  purple: '#8B5CF6',
  red: '#EF4444',
  ink: '#1F2937',
  wood: '#E9B872',
  woodDark: '#C98B45',
  white: '#FFFFFF',
};

export const FONT = "'Rubik', 'Heebo', sans-serif";

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** spring that starts at a given second */
export const useSpringAt = (atSec: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - atSec * fps, fps, config: {damping: 12, stiffness: 120, ...cfg}});
};

export const useSec = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

/* ------------------------------------------------------------------ */
/* Mascot: a basketball with a face                                    */
/* ------------------------------------------------------------------ */
export const Ball: React.FC<{
  size?: number;
  face?: boolean;
  mood?: 'happy' | 'wow' | 'wink' | 'laugh';
  rotate?: number;
  squash?: number; // 0 = round, 1 = very squashed
  blinkSeed?: number;
}> = ({size = 200, face = true, mood = 'happy', rotate = 0, squash = 0, blinkSeed = 0}) => {
  const frame = useCurrentFrame();
  const cycle = (frame + blinkSeed * 37) % 110;
  const blink = cycle > 104 ? 0.1 : 1;
  const sx = 1 + squash * 0.25;
  const sy = 1 - squash * 0.25;
  const pupilShift = Math.sin(frame / 25 + blinkSeed) * 3;
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220" style={{overflow: 'visible', transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 100%'}}>
      <defs>
        <radialGradient id={`bg${blinkSeed}`} cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#FFC58A" />
          <stop offset="40%" stopColor={C.orange} />
          <stop offset="85%" stopColor={C.orangeDark} />
          <stop offset="100%" stopColor="#7A2E05" />
        </radialGradient>
        <radialGradient id={`rim${blinkSeed}`} cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(60,15,0,0.45)" />
        </radialGradient>
        <radialGradient id={`spec${blinkSeed}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <filter id={`sh${blinkSeed}`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <ellipse cx="0" cy="106" rx={74 * (1 + squash)} ry="13" fill="rgba(0,0,0,0.35)" filter={`url(#sh${blinkSeed})`} />
      <g transform={`rotate(${rotate})`}>
        <circle r="100" fill={`url(#bg${blinkSeed})`} stroke="#7A2E05" strokeWidth="5" />
        <path d="M-100 0 H100" stroke="#5B2203" strokeWidth="6" fill="none" />
        <path d="M0 -100 V100" stroke="#5B2203" strokeWidth="6" fill="none" />
        <path d="M-70 -71 Q-25 0 -70 71" stroke="#5B2203" strokeWidth="6" fill="none" />
        <path d="M70 -71 Q25 0 70 71" stroke="#5B2203" strokeWidth="6" fill="none" />
      </g>
      <circle r="100" fill={`url(#rim${blinkSeed})`} />
      <ellipse cx="-42" cy="-52" rx="34" ry="22" transform="rotate(-35 -42 -52)" fill={`url(#spec${blinkSeed})`} />
      {face && (
        <g>
          <ellipse cx="-34" cy="-18" rx="24" ry={28 * blink} fill="white" stroke={C.ink} strokeWidth="4" />
          <ellipse cx="34" cy="-18" rx="24" ry={(mood === 'wink' ? 4 : 28) * blink} fill="white" stroke={C.ink} strokeWidth="4" />
          {blink > 0.5 && (
            <>
              <circle cx={-30 + pupilShift} cy="-14" r="11" fill={C.ink} />
              <circle cx={-26 + pupilShift} cy="-19" r="4" fill="white" />
              {mood !== 'wink' && <circle cx={38 + pupilShift} cy="-14" r="11" fill={C.ink} />}
              {mood !== 'wink' && <circle cx={42 + pupilShift} cy="-19" r="4" fill="white" />}
            </>
          )}
          <ellipse cx="-58" cy="22" rx="13" ry="8" fill="#FF4F7B" opacity="0.55" />
          <ellipse cx="58" cy="22" rx="13" ry="8" fill="#FF4F7B" opacity="0.55" />
          {mood === 'wow' ? (
            <ellipse cx="0" cy="38" rx="16" ry="20" fill={C.ink} />
          ) : mood === 'laugh' ? (
            <path d="M-36 24 Q0 78 36 24 Z" fill={C.ink} />
          ) : (
            <path d="M-32 28 Q0 60 32 28" stroke={C.ink} strokeWidth="7" fill="none" strokeLinecap="round" />
          )}
        </g>
      )}
    </svg>
  );
};

/** Bouncing ball on a floor line: returns {y, squash} for given time */
export const bounce = (tSec: number, period = 0.6, height = 220) => {
  const p = (tSec % period) / period; // 0..1
  const y = -Math.sin(p * Math.PI) * height;
  const squash = p < 0.08 ? 1 - p / 0.08 : p > 0.92 ? (p - 0.92) / 0.08 : 0;
  return {y, squash: squash * 0.8};
};

/* ------------------------------------------------------------------ */
/* Hoop                                                                */
/* ------------------------------------------------------------------ */
export const Hoop: React.FC<{size?: number; swishAt?: number | null}> = ({size = 360, swishAt = null}) => {
  const t = useSec();
  const k = swishAt === null ? 0 : interpolate(t - swishAt, [0, 0.15, 0.6], [0, 1, 0], clamp);
  const wob = Math.sin((t - (swishAt ?? 0)) * 30) * 10 * k;
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="board" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCE3EC" />
        </linearGradient>
      </defs>
      <rect x="30" y="22" width="260" height="170" rx="14" fill="#94A3B8" stroke={C.ink} strokeWidth="7" />
      <rect x="20" y="10" width="260" height="170" rx="14" fill="url(#board)" stroke={C.ink} strokeWidth="7" />
      <path d="M40 22 L120 22 L60 120 L32 120 Z" fill="white" opacity="0.5" />
      <path d="M88 200 A62 12 0 0 1 212 200" fill="none" stroke="#8A3A06" strokeWidth="10" />
      <rect x="105" y="80" width="90" height="70" fill="none" stroke={C.red} strokeWidth="7" />
      <rect x="140" y="178" width="20" height="18" fill="#9CA3AF" />
      {/* net */}
      <g transform={`translate(150 200) scale(1 ${1 + k * 0.25})`}>
        {[-50, -30, -10, 10, 30, 50].map((x, i) => (
          <path key={i} d={`M${x} 0 L${x * 0.55 + wob * 0.3} 80`} stroke="white" strokeWidth="4" />
        ))}
        {[20, 45, 70].map((y, i) => (
          <path key={i} d={`M${-50 + y * 0.28} ${y} Q${wob} ${y + 8} ${50 - y * 0.28} ${y}`} stroke="white" strokeWidth="4" fill="none" />
        ))}
        {[-50, -30, -10, 10, 30, 50].map((x, i) => (
          <path key={`s${i}`} d={`M${x} 0 L${x * 0.55 + wob * 0.3} 80`} stroke="#CBD5E1" strokeWidth="1.5" />
        ))}
      </g>
      <path d="M88 200 A62 12 0 0 0 212 200" fill="none" stroke={C.orangeDark} strokeWidth="11" />
      <path d="M96 204 A56 9 0 0 0 204 204" fill="none" stroke="#FFB067" strokeWidth="3" opacity="0.8" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Cartoon player                                                      */
/* ------------------------------------------------------------------ */
const SKINS = ['#F5D0A9', '#E0AC69', '#C68642', '#8D5524', '#FFDBAC'];
export const Player: React.FC<{color: string; number: number | string; size?: number; seed?: number; arms?: 'down' | 'up' | 'shoot'}> = ({
  color,
  number,
  size = 160,
  seed = 0,
  arms = 'down',
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 6 + seed) * 4;
  const skin = SKINS[seed % SKINS.length];
  const hair = ['#2B1B0E', '#5A3A1A', '#111', '#8B4513', '#E8B04A'][seed % 5];
  const armL = arms === 'up' || arms === 'shoot' ? 'M-40 70 L-62 20' : 'M-40 70 L-55 125';
  const armR = arms === 'up' ? 'M40 70 L62 20' : arms === 'shoot' ? 'M40 70 L50 10' : 'M40 70 L55 125';
  return (
    <svg width={size} height={size * 1.6} viewBox="-80 -60 160 260" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        <path d={armL} stroke={skin} strokeWidth="16" strokeLinecap="round" />
        <path d={armR} stroke={skin} strokeWidth="16" strokeLinecap="round" />
        <path d="M-22 150 L-26 195" stroke={skin} strokeWidth="18" strokeLinecap="round" />
        <path d="M22 150 L26 195" stroke={skin} strokeWidth="18" strokeLinecap="round" />
        <rect x="-38" y="190" width="28" height="12" rx="6" fill={C.ink} />
        <rect x="10" y="190" width="28" height="12" rx="6" fill={C.ink} />
        <rect x="-42" y="55" width="84" height="80" rx="18" fill={color} stroke={C.ink} strokeWidth="5" />
        <rect x="-42" y="125" width="84" height="35" rx="10" fill={color} stroke={C.ink} strokeWidth="5" />
        <text x="0" y="110" textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize="44" fill="white" stroke={C.ink} strokeWidth="2">
          {number}
        </text>
        <circle cx="0" cy="10" r="42" fill={skin} stroke={C.ink} strokeWidth="5" />
        <path d="M-42 4 Q-40 -40 0 -36 Q40 -40 42 4 Q20 -14 0 -12 Q-20 -14 -42 4Z" fill={hair} />
        <circle cx="-14" cy="12" r="6" fill={C.ink} />
        <circle cx="14" cy="12" r="6" fill={C.ink} />
        <path d="M-14 28 Q0 40 14 28" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */
export const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'scale' | 'up' | 'right' | 'left'}> = ({
  at,
  children,
  style,
  from = 'scale',
}) => {
  const s = useSpringAt(at, {damping: 10, stiffness: 140});
  const op = interpolate(s, [0, 0.3], [0, 1], clamp);
  let transform = `perspective(1200px) rotateX(${(1 - s) * -75}deg) scale(${0.5 + 0.5 * s})`;
  if (from === 'up') transform = `perspective(1200px) translateY(${(1 - s) * 200}px) rotateX(${(1 - s) * 60}deg)`;
  if (from === 'right') transform = `perspective(1200px) translateX(${(1 - s) * 900}px) rotateY(${(1 - s) * -70}deg)`;
  if (from === 'left') transform = `perspective(1200px) translateX(${(1 - s) * -900}px) rotateY(${(1 - s) * 70}deg)`;
  return <div style={{opacity: op, transform, ...style}}>{children}</div>;
};

/** stacked shadows that look like 3D extruded letters, plus a soft drop shadow */
const extrude = (size: number, color: string) => {
  const depth = Math.max(4, Math.round(size / 11));
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) layers.push(`${i * 0.35}px ${i}px 0 ${color}`);
  layers.push(`${depth * 0.35}px ${depth + size / 10}px ${size / 7}px rgba(0,0,0,0.35)`);
  return layers.join(', ');
};

export const BigText: React.FC<{children: React.ReactNode; size?: number; color?: string; stroke?: string; style?: React.CSSProperties}> = ({
  children,
  size = 120,
  color = 'white',
  stroke = C.ink,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      color,
      direction: 'rtl',
      lineHeight: 1.1,
      WebkitTextStroke: `${Math.max(3, size / 22)}px ${stroke}`,
      paintOrder: 'stroke fill',
      textShadow: extrude(size, stroke),
      textAlign: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = 'white', style}) => {
  const frame = useCurrentFrame();
  const ry = Math.sin(frame / 38) * 5;
  const rx = Math.sin(frame / 51 + 1) * 3;
  return (
    <div
      style={{
        background: `linear-gradient(160deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.10) 100%), ${color}`,
        borderRadius: 36,
        border: `7px solid ${C.ink}`,
        boxShadow: `0 8px 0 ${C.ink}, 0 16px 0 ${C.ink}, 0 34px 40px rgba(0,0,0,0.35)`,
        padding: '24px 40px',
        fontFamily: FONT,
        direction: 'rtl',
        ...style,
        transform: `perspective(1400px) rotateY(${ry}deg) rotateX(${rx}deg) ${style?.transform ?? ''}`,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Confetti                                                            */
/* ------------------------------------------------------------------ */
export const Confetti: React.FC<{at: number; count?: number}> = ({at, count = 90}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps - at;
  if (t < 0) return null;
  const colors = [C.orange, C.yellow, C.pink, C.sky, C.green, C.purple];
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const x0 = random(`x${i}`) * width;
        const vx = (random(`vx${i}`) - 0.5) * 500;
        const vy = -600 - random(`vy${i}`) * 700;
        const x = x0 + vx * t;
        const y = height + vy * t + 900 * t * t;
        const rot = t * 400 * (random(`r${i}`) - 0.5) * 4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 18,
              height: 30,
              background: colors[i % colors.length],
              borderRadius: 4,
              transform: `rotate(${rot}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Backgrounds                                                         */
/* ------------------------------------------------------------------ */
export const Sunburst: React.FC<{c1: string; c2: string}> = ({c1, c2}) => {
  const frame = useCurrentFrame();
  const rays = 18;
  return (
    <div style={{position: 'absolute', inset: 0, background: c1, overflow: 'hidden'}}>
      <svg width="100%" height="100%" viewBox="-960 -540 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={`rotate(${frame * 0.25})`}>
          {new Array(rays).fill(0).map((_, i) => {
            const a1 = (i / rays) * Math.PI * 2;
            const a2 = a1 + Math.PI / rays;
            const R = 2400;
            return <path key={i} d={`M0 0 L${Math.cos(a1) * R} ${Math.sin(a1) * R} L${Math.cos(a2) * R} ${Math.sin(a2) * R}Z`} fill={c2} opacity="0.55" />;
          })}
        </g>
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 40%, rgba(0,0,0,0.32) 100%)'}} />
    </div>
  );
};

export const Court: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${C.sky} 0%, #7DD3FC 58%, ${C.wood} 58%, ${C.woodDark} 100%)`}}>
    <svg width="1920" height="1080" style={{position: 'absolute', inset: 0}}>
      {new Array(14).fill(0).map((_, i) => (
        <line key={i} x1={i * 150} y1={626} x2={i * 150 - 80} y2={1080} stroke="rgba(120,70,20,0.18)" strokeWidth="4" />
      ))}
      <ellipse cx="960" cy="900" rx="520" ry="110" fill="none" stroke="white" strokeWidth="8" opacity="0.8" />
      <line x1="0" y1="660" x2="1920" y2="660" stroke="white" strokeWidth="8" opacity="0.8" />
    </svg>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 70%, rgba(255,240,200,0.35) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.35) 100%)'}} />
  </div>
);

export const easeOut = Easing.out(Easing.cubic);
