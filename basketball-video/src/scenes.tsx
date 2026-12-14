import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Stick, Triptych} from './footage';
import {Ball, BigText, bounce, C, Card, clamp, Confetti, Court, FONT, Hoop, Player, Pop, Sunburst, useSec, useSpringAt} from './parts';

/** narration starts this many seconds into every scene */
export const LEAD = 0.5;
const v = (t: number) => t + LEAD;

const center: React.CSSProperties = {position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center'};

/* ================================================================== */
/* 1. INTRO                                                            */
/* ================================================================== */
export const IntroScene: React.FC<{presenters: string[]; namesAt: number; nameTimes: number[]}> = ({presenters, namesAt, nameTimes}) => {
  const t = useSec();
  // ball flies in from left, bounces, then shoots into hoop at 3.6s
  const shootStart = v(3.6);
  const shootEnd = shootStart + 0.9;
  let bx: number, by: number, squash = 0, rot = t * 300;
  if (t < shootStart) {
    const b = bounce(t, 0.55, 180);
    bx = interpolate(t, [0, 1.4], [-300, 520], {...clamp, easing: Easing.out(Easing.quad)});
    by = 760 + b.y;
    squash = b.squash;
  } else {
    const p = interpolate(t, [shootStart, shootEnd], [0, 1], clamp);
    bx = interpolate(p, [0, 1], [520, 1440]);
    by = 760 - Math.sin(p * Math.PI) * 400 + p * (330 - 760);
    if (t > shootEnd) by = 330 + (t - shootEnd) * 900;
  }
  const titleS = useSpringAt(v(3.7), {damping: 8, stiffness: 160});
  const namesOut = interpolate(t, [namesAt - 0.4, namesAt], [1, 0], clamp);
  const ns = (i: number) => namesAt + 0.3 + (nameTimes[i] ?? 0.2 + i * 0.35);
  return (
    <AbsoluteFill>
      <div style={{opacity: namesOut}}>
        <Triptych
          dim={0.45}
          clips={[
            {src: 'v0', from: 28, at: 0, dur: 6, label: '🏀', color: C.orange},
            {src: 'v2', from: 24.6, at: 0, dur: 6, label: '🔥', color: C.yellow},
            {src: 'v0', from: 84, at: 0, dur: 6, label: '⭐', color: C.pink},
          ]}
        />
        <Pop at={v(0.2)} style={{...center, left: 0, right: 0, top: 70}}>
          <BigText size={110} color={C.yellow}>
            שָׁלוֹם כִּתָּה ג'3!
          </BigText>
        </Pop>
        <div style={{position: 'absolute', left: 1290, top: 180}}>
          <Hoop size={340} swishAt={shootEnd} />
        </div>
        <div style={{position: 'absolute', left: bx - 110, top: by - 220, zIndex: t > shootEnd ? 0 : 2}}>
          <Ball size={220} rotate={rot} squash={squash} mood={t > shootEnd ? 'laugh' : 'happy'} />
        </div>
        <div style={{...center, left: 0, right: 0, top: 560, transform: `scale(${titleS}) rotate(${(1 - titleS) * -20}deg)`}}>
          <BigText size={200} color="white" stroke={C.blue}>
            כַּדּוּרְסַל!
          </BigText>
        </div>
      </div>
      {/* presenters */}
      {t > namesAt && (
        <AbsoluteFill style={{background: C.blue}}>
          <Sunburst c1={C.blue} c2="#2B4FB8" />
          <Pop at={namesAt + 0.1} style={{...center, left: 0, right: 0, top: 80}}>
            <BigText size={100} color={C.yellow}>
              מַצִּיגִים:
            </BigText>
          </Pop>
          <div style={{...center, left: 80, right: 80, top: 380, flexWrap: 'wrap', gap: 36, direction: 'rtl'}}>
            {(presenters.length ? presenters : ['שֵׁם', 'שֵׁם', 'שֵׁם']).map((n, i) => (
              <Pop key={i} at={ns(i)}>
                <Card color={[C.orange, C.yellow, C.pink, C.green, C.sky, C.purple][i % 6]} style={{display: 'flex', alignItems: 'center', gap: 20}}>
                  <Ball size={90} blinkSeed={i + 3} />
                  <span style={{fontSize: 88, fontWeight: 700, color: C.ink}}>{n}</span>
                </Card>
              </Pop>
            ))}
          </div>
          <div style={{position: 'absolute', left: 120, top: 620}}>
            <Stick pose="cheer" size={330} color="white" />
          </div>
          <div style={{position: 'absolute', right: 120, top: 620}}>
            <Stick pose="cheer" size={330} color="white" seed={2} flip />
          </div>
          <div style={{position: 'absolute', left: 860, top: 850}}>
            <Ball size={180} mood="wink" rotate={Math.sin(t * 3) * 10} squash={bounce(t, 0.5, 0).squash} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 2. HISTORY                                                          */
/* ================================================================== */
export const HistoryScene: React.FC = () => {
  const t = useSec();
  const year = Math.round(interpolate(t, [v(1.9), v(3.8)], [2026, 1891], {...clamp, easing: Easing.out(Easing.cubic)}));
  const snow = new Array(40).fill(0).map((_, i) => {
    const x = (i * 197) % 1920;
    const y = ((t * (60 + (i % 5) * 20) + i * 83) % 1150) - 60;
    return <div key={i} style={{position: 'absolute', left: x + Math.sin(t + i) * 20, top: y, width: 14, height: 14, borderRadius: 7, background: 'white', opacity: 0.8}} />;
  });
  const basketIn = useSpringAt(v(12.4), {damping: 9});
  const born = useSpringAt(v(14.8), {damping: 7, stiffness: 160});
  const ladderPhase = interpolate(t, [v(19), v(21.8)], [0, 1], clamp);
  const showLadder = t > v(17);
  const ladderGuyY = interpolate(ladderPhase, [0, 1], [820, 450]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#1E3A8A, #3B5FCF)'}} />
      {snow}
      {/* year counter */}
      <Pop at={v(0.2)} style={{position: 'absolute', right: 90, top: 60}}>
        <Card color={C.yellow} style={{padding: '10px 50px'}}>
          <div style={{fontSize: 150, fontWeight: 700, color: C.ink, direction: 'ltr'}}>{year}</div>
        </Card>
      </Pop>
      {/* gym wall */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, background: C.wood, borderTop: `8px solid ${C.woodDark}`}} />
      {/* teacher */}
      <Pop at={v(6.1)} from="right" style={{position: 'absolute', right: 170, top: 380}}>
        <Player color={C.green} number="?" size={230} seed={1} arms={t > v(12.2) ? 'up' : 'down'} />
      </Pop>
      <Pop at={v(7.2)} style={{position: 'absolute', right: 80, top: 300}}>
        <Card style={{padding: '8px 26px'}}>
          <div style={{fontSize: 54, fontWeight: 700, color: C.ink}}>ג'יימס נייסמית'</div>
          <div style={{fontSize: 38, fontWeight: 500, color: C.blue, textAlign: 'center'}}>מוֹרֶה לְהִתְעַמְּלוּת</div>
        </Card>
      </Pop>
      {/* question */}
      <Pop at={v(10.9)} style={{position: 'absolute', left: 820, top: 330}}>
        <BigText size={170} color={C.yellow}>
          ?
        </BigText>
      </Pop>
      {/* peach basket */}
      <div style={{position: 'absolute', left: 260, top: 200, transform: `translateY(${(1 - basketIn) * -700}px)`}}>
        <svg width="320" height="300" viewBox="0 0 320 300">
          <rect x="140" y="0" width="40" height="70" fill={C.woodDark} />
          <path d="M40 70 L280 70 L250 240 L70 240 Z" fill="#C2803C" stroke={C.ink} strokeWidth="7" />
          {[100, 140, 180, 220].map((y) => (
            <path key={y} d={`M${40 + (y - 70) * 0.18} ${y - 20} L${280 - (y - 70) * 0.18} ${y - 20}`} stroke="#8A5520" strokeWidth="6" />
          ))}
          <ellipse cx="160" cy="70" rx="120" ry="18" fill="#8A5520" stroke={C.ink} strokeWidth="7" />
          {/* peaches */}
          <circle cx="120" cy="58" r="24" fill="#FFB38A" stroke={C.ink} strokeWidth="4" />
          <circle cx="190" cy="56" r="26" fill="#FF9F6B" stroke={C.ink} strokeWidth="4" />
          <path d="M190 30 q10 -14 22 -8" stroke={C.green} strokeWidth="6" fill="none" />
        </svg>
      </div>
      {showLadder && (
        <>
          {/* ball inside basket */}
          <div style={{position: 'absolute', left: 355, top: 140}}>
            <Ball size={130} mood={ladderPhase > 0.95 ? 'laugh' : 'wow'} />
          </div>
          <Pop at={v(17)} from="up" style={{position: 'absolute', left: 300, top: 430}}>
            <svg width="200" height="520" viewBox="0 0 200 520">
              <rect x="20" y="0" width="16" height="520" fill="#8A5520" />
              <rect x="164" y="0" width="16" height="520" fill="#8A5520" />
              {[40, 120, 200, 280, 360, 440].map((y) => (
                <rect key={y} x="20" y={y} width="160" height="14" fill="#A86A2E" />
              ))}
            </svg>
          </Pop>
          <div style={{position: 'absolute', left: 300, top: ladderGuyY, transform: `rotate(${Math.sin(t * 12) * 4}deg)`}}>
            <Player color={C.red} number={1} size={150} seed={3} arms="up" />
          </div>
          <Pop at={v(18.2)} style={{position: 'absolute', left: 560, top: 120}}>
            <Card color={C.pink} style={{padding: '10px 30px'}}>
              <div style={{fontSize: 64, fontWeight: 700, color: 'white'}}>לַסַּל הָיְתָה תַּחְתִּית! 😅</div>
            </Card>
          </Pop>
        </>
      )}
      {/* born banner */}
      {t > v(14.8) && t < v(17) && (
        <div style={{...center, left: 0, right: 0, top: 560, transform: `scale(${born})`}}>
          <BigText size={150} color={C.orange}>
            נוֹלַד הַכַּדּוּרְסַל! 🎉
          </BigText>
        </div>
      )}
      <Confetti at={v(14.8)} count={70} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 3. HOW TO PLAY                                                      */
/* ================================================================== */
export const HowToScene: React.FC = () => {
  const t = useSec();
  const {fps} = useVideoConfig();
  const teamA = [0, 1, 2, 3, 4];
  const showNo = t > v(9.2) && t < v(11.4);
  const dribbling = t > v(11.4);
  const passT = interpolate(t, [v(16.2), v(16.9)], [0, 1], clamp);
  const db = bounce(t, 0.4, 150);
  let ballX = 820,
    ballY = 760 + db.y;
  if (passT > 0) {
    ballX = interpolate(passT, [0, 1], [820, 1280]);
    ballY = 640 - Math.sin(passT * Math.PI) * 220;
  }
  const playersOut = interpolate(t, [v(9.0), v(9.4)], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Court />
      <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 30}}>
        <BigText size={110} color={C.yellow}>
          אֵיךְ מְשַׂחֲקִים?
        </BigText>
      </Pop>
      {/* 5 vs 5 */}
      <div style={{opacity: playersOut}}>
        {teamA.map((i) => (
          <Pop key={`a${i}`} at={v(3.7) + i * 0.12} from="right" style={{position: 'absolute', right: 60 + i * 150, top: 330 + (i % 2) * 60}}>
            <Player color={C.orange} number={i + 1} size={130} seed={i} />
          </Pop>
        ))}
        {teamA.map((i) => (
          <Pop key={`b${i}`} at={v(3.9) + i * 0.12} from="left" style={{position: 'absolute', left: 60 + i * 150, top: 330 + (i % 2) * 60}}>
            <Player color={C.blue} number={i + 6} size={130} seed={i + 2} />
          </Pop>
        ))}
        <Pop at={v(3.9)} style={{...center, left: 0, right: 0, top: 220}}>
          <Card color={C.yellow} style={{padding: '6px 40px'}}>
            <div style={{fontSize: 110, fontWeight: 700, color: C.ink}}>5 נֶגֶד 5</div>
          </Card>
        </Pop>
        <Pop at={v(5.6)} from="up" style={{...center, left: 0, right: 0, top: 830}}>
          <Card style={{padding: '6px 34px'}}>
            <div style={{fontSize: 66, fontWeight: 700, color: C.ink}}>🎯 הַמַּטָּרָה: לְהַכְנִיס סַל!</div>
          </Card>
        </Pop>
      </div>
      {/* no running with ball */}
      {showNo && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 760, top: 330}}>
            <Player color={C.orange} number={7} size={200} seed={4} arms="up" />
          </div>
          <div style={{position: 'absolute', left: 800, top: 230}}>
            <Ball size={130} mood="wow" />
          </div>
          <Pop at={v(9.4)} style={{position: 'absolute', left: 690, top: 260}}>
            <svg width="420" height="420" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke={C.red} strokeWidth="9" />
              <path d="M19 19 L81 81" stroke={C.red} strokeWidth="9" />
            </svg>
          </Pop>
          <Pop at={v(9.6)} style={{...center, left: 0, right: 0, top: 800}}>
            <Card color={C.red} style={{padding: '6px 34px'}}>
              <div style={{fontSize: 72, fontWeight: 700, color: 'white'}}>אָסוּר לָרוּץ עִם הַכַּדּוּר בַּיָּד!</div>
            </Card>
          </Pop>
        </AbsoluteFill>
      )}
      {/* dribble + pass */}
      {dribbling && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 640, top: 380}}>
            <Player color={C.orange} number={7} size={200} seed={4} />
          </div>
          <Pop at={v(16)} from="right" style={{position: 'absolute', left: 1240, top: 380}}>
            <Player color={C.orange} number={10} size={200} seed={2} arms={passT > 0.8 ? 'up' : 'down'} />
          </Pop>
          <div style={{position: 'absolute', left: ballX - 60, top: ballY - 120}}>
            <Ball size={120} squash={passT > 0 ? 0 : db.squash} rotate={t * 200} blinkSeed={2} />
          </div>
          <Pop at={v(11.9)} style={{position: 'absolute', left: 90, top: 260}}>
            <Card color={C.green} style={{padding: '6px 30px'}}>
              <div style={{fontSize: 90, fontWeight: 700, color: 'white'}}>מְכַדְרְרִים ⬇️⬆️</div>
            </Card>
          </Pop>
          <Pop at={v(16.4)} style={{position: 'absolute', right: 120, top: 220}}>
            <Card color={C.sky} style={{padding: '6px 30px'}}>
              <div style={{fontSize: 90, fontWeight: 700, color: 'white'}}>מוֹסְרִים! 🤝</div>
            </Card>
          </Pop>
        </AbsoluteFill>
      )}
      {/* frame-based tick to keep fps referenced */}
      <div style={{display: 'none'}}>{fps}</div>
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 4. POINTS                                                           */
/* ================================================================== */
const PointCard: React.FC<{at: number; value: string; label: string; color: string; hi: boolean}> = ({at, value, label, color, hi}) => {
  const t = useSec();
  const wig = hi ? Math.sin(t * 10) * 3 : 0;
  return (
    <Pop at={at} from="up">
      <div style={{transform: `scale(${hi ? 1.08 : 0.94}) rotate(${wig}deg)`, transition: 'none'}}>
        <Card color={color} style={{width: 430, height: 430, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 10}}>
          <div style={{fontSize: 260, fontWeight: 700, color: 'white', WebkitTextStroke: `10px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1}}>{value}</div>
          <div style={{fontSize: 64, fontWeight: 700, color: C.ink, marginTop: 10}}>{label}</div>
        </Card>
      </div>
    </Pop>
  );
};

export const PointsScene: React.FC = () => {
  const t = useSec();
  const heightPart = t > v(12.5);
  const hi = (a: number, b: number) => t >= v(a) && t < v(b);
  const ruler = interpolate(t, [v(14), v(15.4)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Sunburst c1={C.purple} c2="#A78BFA" />
      {!heightPart && (
        <>
          <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 40}}>
            <BigText size={110} color={C.yellow}>
              כַּמָּה שָׁוֶה סַל?
            </BigText>
          </Pop>
          <div style={{...center, left: 0, right: 0, top: 290, gap: 60, direction: 'rtl'}}>
            <PointCard at={v(2.0)} value="2" label="סַל רָגִיל" color={C.orange} hi={hi(2, 3.5)} />
            <PointCard at={v(5.8)} value="3" label="שְׁלָשָׁה 🔥" color={C.pink} hi={hi(5.8, 8.5)} />
            <PointCard at={v(8.5)} value="1" label="עוֹנְשִׁין" color={C.green} hi={hi(8.5, 12.5)} />
          </div>
          <Confetti at={v(6.2)} count={50} />
        </>
      )}
      {heightPart && (
        <AbsoluteFill>
          <div style={{position: 'absolute', inset: 0, background: '#FDE68A'}} />
          {/* room ceiling */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: '#E5E7EB', borderBottom: `8px solid ${C.ink}`}} />
          <div style={{position: 'absolute', left: 40, top: 230, fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.ink, direction: 'rtl'}}>
            ⬆️ הַתִּקְרָה בַּחֶדֶר
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: C.wood, borderTop: `8px solid ${C.woodDark}`}} />
          {/* pole + hoop rising through ceiling */}
          <div style={{position: 'absolute', left: 1220, bottom: 120, width: 34, height: 960 * ruler, background: '#6B7280', border: `5px solid ${C.ink}`}} />
          <div style={{position: 'absolute', left: 1060, top: 960 - 960 * ruler - 230}}>
            <Hoop size={300} />
          </div>
          {/* ruler */}
          <div style={{position: 'absolute', left: 1500, bottom: 120, width: 70, height: 900 * ruler, background: C.yellow, border: `6px solid ${C.ink}`, overflow: 'hidden'}}>
            {[0, 1, 2].map((m) => (
              <div key={m} style={{position: 'absolute', bottom: m * 300 + 296, left: 0, right: 0, height: 8, background: C.ink}} />
            ))}
          </div>
          <Pop at={v(15)} style={{position: 'absolute', left: 1600, top: 60}}>
            <BigText size={150} color={C.orange}>
              3 מ'
            </BigText>
          </Pop>
          {/* kid */}
          <div style={{position: 'absolute', left: 520, bottom: 110}}>
            <Player color={C.sky} number={3} size={170} seed={2} arms={t > v(16) ? 'up' : 'down'} />
          </div>
          <Pop at={v(16.2)} style={{position: 'absolute', left: 300, top: 420}}>
            <Card color="white">
              <div style={{fontSize: 70, fontWeight: 700, color: C.ink}}>וָואוּ! גָּבוֹהַּ! 😮</div>
            </Card>
          </Pop>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 5. CHAMPION WORDS + GAME TIME                                       */
/* ================================================================== */
const WordCard: React.FC<{at: number; word: string; desc: string; color: string; icon: React.ReactNode}> = ({at, word, desc, color, icon}) => (
  <Pop at={at} from="right">
    <Card color={color} style={{width: 1500, display: 'flex', alignItems: 'center', gap: 40, padding: '16px 40px'}}>
      <div style={{width: 160, display: 'flex', justifyContent: 'center'}}>{icon}</div>
      <div>
        <div style={{fontSize: 100, fontWeight: 700, color: 'white', WebkitTextStroke: `5px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{word}</div>
        <div style={{fontSize: 56, fontWeight: 700, color: C.ink}}>{desc}</div>
      </div>
    </Card>
  </Pop>
);

export const WordsScene: React.FC = () => {
  const t = useSec();
  const timePart = t > v(12.3);
  const clockA = interpolate(t, [v(13.5), v(20.5)], [0, 720], clamp);
  return (
    <AbsoluteFill>
      <Sunburst c1={C.green} c2="#4ADE80" />
      {!timePart && (
        <>
          <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 30}}>
            <BigText size={100} color={C.yellow}>
              🏆 מִלִּים שֶׁל אַלּוּפִים
            </BigText>
          </Pop>
          <div style={{...center, flexDirection: 'column', left: 0, right: 0, top: 200, gap: 34}}>
            <WordCard at={v(2.5)} word="אַסִּיסְט" desc="מְסִירָה לְחָבֵר שֶׁקּוֹלֵעַ" color={C.sky} icon={<span style={{fontSize: 120}}>🤝</span>} />
            <WordCard at={v(5.7)} word="רִיבָּאוּנְד" desc="תּוֹפְסִים כַּדּוּר שֶׁלֹּא נִכְנַס" color={C.orange} icon={<Ball size={130} mood="wow" blinkSeed={4} />} />
            <WordCard at={v(9.3)} word="חֲסִימָה" desc="עוֹצְרִים אֶת הַזְּרִיקָה!" color={C.red} icon={<span style={{fontSize: 120}}>✋</span>} />
          </div>
        </>
      )}
      {timePart && (
        <AbsoluteFill>
          <Pop at={v(12.4)} style={{...center, left: 0, right: 0, top: 40}}>
            <BigText size={110} color={C.yellow}>
              ⏱️ כַּמָּה זְמַן מִשְׂחָק?
            </BigText>
          </Pop>
          {/* 4 quarters */}
          <div style={{...center, left: 0, right: 0, top: 230, gap: 30, direction: 'rtl'}}>
            {[1, 2, 3, 4].map((q) => (
              <Pop key={q} at={v(13.6) + q * 0.15}>
                <Card color={C.yellow} style={{width: 220, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: 0}}>
                  <div style={{fontSize: 46, fontWeight: 700, color: C.ink}}>רֶבַע</div>
                  <div style={{fontSize: 110, fontWeight: 700, color: C.ink, lineHeight: 1}}>{q}</div>
                </Card>
              </Pop>
            ))}
          </div>
          {/* clock */}
          <div style={{position: 'absolute', left: 860, top: 800}}>
            <svg width="200" height="200" viewBox="-50 -50 100 100">
              <circle r="44" fill="white" stroke={C.ink} strokeWidth="6" />
              <line x1="0" y1="0" x2="0" y2="-32" stroke={C.red} strokeWidth="5" strokeLinecap="round" transform={`rotate(${clockA})`} />
              <circle r="5" fill={C.ink} />
            </svg>
          </div>
          <div style={{...center, left: 0, right: 0, top: 530, gap: 120, direction: 'rtl'}}>
            <Pop at={v(14.8)} from="up">
              <Card color={C.blue} style={{padding: '14px 46px'}}>
                <div style={{fontSize: 70, fontWeight: 700, color: 'white', textAlign: 'center'}}>NBA 🇺🇸</div>
                <div style={{fontSize: 80, fontWeight: 700, color: C.yellow, textAlign: 'center'}}>12 דַּקּוֹת</div>
              </Card>
            </Pop>
            <Pop at={v(18.1)} from="up">
              <Card color="white" style={{padding: '14px 46px'}}>
                <div style={{fontSize: 70, fontWeight: 700, color: C.blue, textAlign: 'center'}}>יִשְׂרָאֵל 🇮🇱</div>
                <div style={{fontSize: 80, fontWeight: 700, color: C.blue, textAlign: 'center'}}>10 דַּקּוֹת</div>
              </Card>
            </Pop>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 6/7. STARS                                                          */
/* ================================================================== */
type Star = {at: number; name: string; fact: string; color: string; num: number | string; badge: string};
const StarCard: React.FC<Star & {seed: number}> = ({at, name, fact, color, num, badge, seed}) => {
  const s = useSpringAt(at, {damping: 11});
  const t = useSec();
  const glow = t > at ? 0.5 + 0.5 * Math.sin((t - at) * 4) : 0;
  return (
    <div style={{transform: `translateY(${(1 - s) * 900}px) rotate(${(1 - s) * 12}deg)`, opacity: interpolate(s, [0, 0.2], [0, 1], clamp)}}>
      <Card color="white" style={{width: 520, height: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 24px', position: 'relative', boxShadow: `0 14px 0 ${C.ink}, 0 0 ${40 * glow}px ${C.yellow}`}}>
        <div style={{position: 'absolute', top: -40, right: -30, fontSize: 100, transform: `rotate(${Math.sin(t * 3 + seed) * 12}deg)`}}>{badge}</div>
        <div style={{width: 460, height: 330, background: color, borderRadius: 26, border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
          {/* generic jersey (no likeness) */}
          <svg width="300" height="300" viewBox="0 0 200 200">
            <path d="M50 20 L80 10 Q100 34 120 10 L150 20 L190 60 L160 85 L150 75 L150 200 L50 200 L50 75 L40 85 L10 60 Z" fill="white" stroke={C.ink} strokeWidth="7" />
            <text x="100" y="150" textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize="80" fill={color} stroke={C.ink} strokeWidth="3">
              {num}
            </text>
          </svg>
        </div>
        <div style={{fontSize: 72, fontWeight: 700, color: C.ink, marginTop: 20, textAlign: 'center', lineHeight: 1.05}}>{name}</div>
        <div style={{fontSize: 46, fontWeight: 500, color: C.blue, marginTop: 14, textAlign: 'center', lineHeight: 1.2}}>{fact}</div>
      </Card>
    </div>
  );
};

export const WorldStarsScene: React.FC = () => {
  const stars: Star[] = [
    {at: v(1.8), name: "מַייקְל ג'וֹרְדָן", fact: '6 אֲלִיפֻיּוֹת NBA', color: C.red, num: 23, badge: '🏆'},
    {at: v(5.2), name: "לֶבְּרוֹן ג'יימְס", fact: 'הֲכִי הַרְבֵּה נְקֻדּוֹת בַּהִיסְטוֹרְיָה', color: C.purple, num: 23, badge: '👑'},
    {at: v(10.3), name: 'סְטֶף קָרִי', fact: 'מֶלֶךְ הַשְּׁלָשׁוֹת', color: C.sky, num: 30, badge: '🎯'},
  ];
  return (
    <AbsoluteFill>
      <Sunburst c1={C.blue} c2="#2B4FB8" />
      <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 30}}>
        <BigText size={100} color={C.yellow}>
          ⭐ כּוֹכְבֵי הָעוֹלָם ⭐
        </BigText>
      </Pop>
      <div style={{...center, left: 0, right: 0, top: 250, gap: 60, direction: 'rtl'}}>
        {stars.map((s, i) => (
          <StarCard key={i} {...s} seed={i} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const IsraelStarsScene: React.FC = () => {
  const t = useSec();
  const stars: Star[] = [
    {at: v(2.9), name: 'טַל בְּרוֹדִי', fact: 'הַקַּפְּטֶן שֶׁל מַכַּבִּי תֵּל אָבִיב', color: C.yellow, num: 6, badge: '🗺️'},
    {at: v(10.2), name: 'עָמְרִי כַּסְפִּי', fact: 'הַיִּשְׂרְאֵלִי הָרִאשׁוֹן בַּ-NBA', color: C.sky, num: 18, badge: '🥇'},
    {at: v(13.5), name: 'דֶּנִי אַבְדִּיָּה', fact: 'מְשַׂחֵק הַיּוֹם בַּ-NBA', color: C.blue, num: 8, badge: '🇮🇱'},
  ];
  const bubble = useSpringAt(v(8.4), {damping: 8, stiffness: 170});
  const bubbleOut = interpolate(t, [v(10), v(10.3)], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'white'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, height: 60, background: '#0038B8'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, height: 60, background: '#0038B8'}} />
      <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 150}}>
        <BigText size={96} color="#0038B8" stroke="white" style={{textShadow: 'none', WebkitTextStroke: '0px'}}>
          🇮🇱 הַכּוֹכָבִים שֶׁלָּנוּ 🇮🇱
        </BigText>
      </Pop>
      <div style={{...center, left: 0, right: 0, top: 290, gap: 60, direction: 'rtl', transform: 'scale(0.92)'}}>
        {stars.map((s, i) => (
          <StarCard key={i} {...s} seed={i + 5} />
        ))}
      </div>
      {t > v(8.4) && (
        <div style={{position: 'absolute', right: 560, top: 250, transform: `scale(${bubble * bubbleOut})`, transformOrigin: '100% 100%'}}>
          <Card color={C.yellow} style={{padding: '20px 50px', borderRadius: 60}}>
            <div style={{fontSize: 96, fontWeight: 700, color: C.ink}}>"אֲנַחְנוּ עַל הַמַּפָּה!"</div>
          </Card>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 8. CRAZY FACTS                                                      */
/* ================================================================== */
export const FactsScene: React.FC = () => {
  const t = useSec();
  const part = t < v(8) ? 0 : t < v(13.2) ? 1 : 2;
  const shake = part === 0 && t > v(6.2) && t < v(7.2) ? Math.sin(t * 60) * 8 : 0;
  const hundred = Math.round(interpolate(t, [v(10.9), v(11.6)], [0, 100], clamp));
  return (
    <AbsoluteFill>
      <Sunburst c1={C.pink} c2="#FF8CC0" />
      <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 30}}>
        <BigText size={110} color={C.yellow}>
          🤯 עֻבְדּוֹת מְטֹרָפוֹת!
        </BigText>
      </Pop>
      {part === 0 && (
        <AbsoluteFill>
          <Pop at={v(2.5)} style={{...center, left: 0, right: 0, top: 230}}>
            <Card color="white" style={{padding: '8px 30px'}}>
              <div style={{fontSize: 64, fontWeight: 700, color: C.ink}}>הַמִּשְׂחָק הָרִאשׁוֹן בַּהִיסְטוֹרְיָה</div>
            </Card>
          </Pop>
          {/* scoreboard */}
          <Pop at={v(4.5)} style={{...center, left: 0, right: 0, top: 420}}>
            <div style={{transform: `translateX(${shake}px)`, background: C.ink, borderRadius: 30, padding: '30px 60px', border: `8px solid ${C.yellow}`, display: 'flex', gap: 60, alignItems: 'center', direction: 'ltr'}}>
              <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 260, color: '#F87171', lineHeight: 1}}>{t > v(6.2) ? '1' : '?'}</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 200, color: 'white'}}>:</div>
              <div style={{fontFamily: 'monospace', fontWeight: 700, fontSize: 260, color: '#F87171', lineHeight: 1}}>{t > v(6.9) ? '0' : '?'}</div>
            </div>
          </Pop>
          <div style={{position: 'absolute', left: 120, top: 640}}>
            <Ball size={220} mood={t > v(7.1) ? 'laugh' : 'wow'} blinkSeed={7} />
          </div>
          <div style={{position: 'absolute', right: 150, top: 560}}>
            <Stick pose={t > v(6.9) ? 'facepalm' : 'stand'} size={380} face={t > v(6.9) ? 'wow' : 'happy'} ball={false} />
          </div>
        </AbsoluteFill>
      )}
      {part === 1 && (
        <AbsoluteFill>
          <Pop at={v(8.2)} style={{...center, left: 0, right: 0, top: 230}}>
            <Card color="white" style={{padding: '8px 30px'}}>
              <div style={{fontSize: 64, fontWeight: 700, color: C.ink}}>ווילט צ'מברליין קָלַע בְּמִשְׂחָק אֶחָד:</div>
            </Card>
          </Pop>
          <div style={{...center, left: 0, right: 0, top: 400, transform: `scale(${1 + (hundred === 100 ? 0.05 * Math.sin(t * 14) : 0)})`}}>
            <BigText size={340} color={C.yellow}>
              {hundred}
            </BigText>
          </div>
          <Pop at={v(11.7)} style={{...center, left: 0, right: 0, top: 820}}>
            <BigText size={90} color="white">
              נְקֻדּוֹת! 💯
            </BigText>
          </Pop>
          <div style={{position: 'absolute', left: 140, top: 520}}>
            <Stick pose={t > v(11.6) ? 'jump' : 'stand'} size={400} ball={false} />
          </div>
          <div style={{position: 'absolute', right: 140, top: 520}}>
            <Stick pose={t > v(11.6) ? 'cheer' : 'stand'} size={400} seed={3} flip ball={false} />
          </div>
          <Confetti at={v(11.6)} count={80} />
        </AbsoluteFill>
      )}
      {part === 2 && (
        <AbsoluteFill>
          <Pop at={v(13.3)} style={{...center, left: 0, right: 0, top: 230}}>
            <Card color="white" style={{padding: '8px 30px'}}>
              <div style={{fontSize: 64, fontWeight: 700, color: C.ink}}>הַכַּדּוּר הָרִאשׁוֹן הָיָה...</div>
            </Card>
          </Pop>
          <div style={{...center, left: 0, right: 0, top: 420}}>
            <SoccerBall at={v(16.8)} />
          </div>
          <Pop at={v(17)} style={{...center, left: 0, right: 0, top: 850}}>
            <BigText size={110} color={C.yellow}>
              כַּדּוּר רֶגֶל! ⚽
            </BigText>
          </Pop>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const SoccerBall: React.FC<{at: number}> = ({at}) => {
  const t = useSec();
  const k = interpolate(t, [at - 0.3, at], [0, 1], clamp); // morph basketball -> soccer
  const spin = t * 120;
  return (
    <div style={{position: 'relative', width: 380, height: 380, transform: `rotate(${Math.sin(t * 2) * 8}deg)`}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - k, transform: `scale(${1 - k * 0.3}) rotate(${spin}deg)`}}>
        <Ball size={380} face={false} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: k, transform: `scale(${0.7 + k * 0.3})`}}>
        <svg width="380" height="380" viewBox="-110 -110 220 220" style={{overflow: 'visible'}}>
          <circle r="100" fill="white" stroke={C.ink} strokeWidth="6" />
          <path d="M0 -30 L29 -9 L18 25 L-18 25 L-29 -9 Z" fill={C.ink} />
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M-16 -100 L16 -100 L22 -78 L0 -62 L-22 -78 Z" fill={C.ink} />
              <line x1="0" y1="-30" x2="0" y2="-62" stroke={C.ink} strokeWidth="4" />
            </g>
          ))}
          <ellipse cx="-34" cy="-10" rx="18" ry="22" fill="white" stroke={C.ink} strokeWidth="4" />
          <ellipse cx="34" cy="-10" rx="18" ry="22" fill="white" stroke={C.ink} strokeWidth="4" />
          <circle cx="-30" cy="-6" r="8" fill={C.ink} />
          <circle cx="38" cy="-6" r="8" fill={C.ink} />
          <path d="M-26 40 Q0 64 26 40" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
};

/* ================================================================== */
/* 9. RECAP + CHALLENGE                                                */
/* ================================================================== */
export const OutroScene: React.FC = () => {
  const t = useSec();
  const challenge = t > v(7.7);
  // ball shot into hoop at "יאללה"
  const sStart = v(12.6),
    sEnd = sStart + 0.8;
  const p = interpolate(t, [sStart, sEnd], [0, 1], clamp);
  const bx = interpolate(p, [0, 1], [420, 1660]);
  let by = 760 - Math.sin(p * Math.PI) * 520 + p * (513 - 760);
  if (t > sEnd) by = 513 + (t - sEnd) * 900;
  const rec = [
    {at: v(1.3), txt: '5 שַׂחְקָנִים', c: C.orange},
    {at: v(3.2), txt: 'סַל = 2', c: C.sky},
    {at: v(4.3), txt: 'שְׁלָשָׁה = 3', c: C.pink},
    {at: v(5.8), txt: 'עוֹנְשִׁין = 1', c: C.green},
  ];
  return (
    <AbsoluteFill>
      {!challenge && (
        <Triptych
          dim={0.55}
          clips={[
            {src: 'v3', from: 20, at: 0, dur: 9, label: '💚', color: C.green},
            {src: 'v1', from: 6, at: 0, dur: 9, label: '💛', color: C.yellow},
            {src: 'v3', from: 0, at: 0, dur: 9, label: '👏', color: C.green},
          ]}
        />
      )}
      {challenge && (
        <Sequence from={Math.round(v(7.7) * 30)} layout="none">
          <Triptych
            dim={0.35}
            clips={[
              {src: 'v3', from: 30, at: 0, dur: 9, label: '🏀', color: C.orange},
              {src: 'v0', from: 118, at: 0, dur: 9, label: '🔥', color: C.yellow},
              {src: 'v3', from: 38, at: 0, dur: 9, label: '🏆', color: C.orange},
            ]}
          />
        </Sequence>
      )}
      {!challenge && (
        <AbsoluteFill>
          <Pop at={v(0.1)} style={{...center, left: 0, right: 0, top: 50}}>
            <BigText size={110} color={C.yellow}>
              📝 מָה לָמַדְנוּ?
            </BigText>
          </Pop>
          <div style={{...center, left: 100, right: 100, top: 300, flexWrap: 'wrap', gap: 50, direction: 'rtl'}}>
            {rec.map((r, i) => (
              <Pop key={i} at={r.at}>
                <Card color={r.c} style={{padding: '20px 50px'}}>
                  <div style={{fontSize: 100, fontWeight: 700, color: 'white', WebkitTextStroke: `4px ${C.ink}`, paintOrder: 'stroke fill'}}>✅ {r.txt}</div>
                </Card>
              </Pop>
            ))}
          </div>
        </AbsoluteFill>
      )}
      {challenge && (
        <AbsoluteFill>
          <Pop at={v(7.9)} style={{...center, left: 0, right: 0, top: 60}}>
            <BigText size={170} color="white" stroke={C.blue}>
              עַכְשָׁו תּוֹרְכֶם!
            </BigText>
          </Pop>
          <Pop at={v(9.8)} style={{...center, left: 0, right: 0, top: 300}}>
            <Card color="white" style={{padding: '10px 40px'}}>
              <div style={{fontSize: 90, fontWeight: 700, color: C.ink}}>🏀 תַּחֲרוּת קְלִיעוֹת 🏀</div>
            </Card>
          </Pop>
          <div style={{position: 'absolute', left: 1500, top: 300}}>
            <Hoop size={320} swishAt={sEnd} />
          </div>
          <div style={{position: 'absolute', left: bx - 100, top: by - 200}}>
            <Ball size={200} rotate={t * 360 * (p > 0 ? 1 : 0.2)} mood={t > sEnd ? 'laugh' : 'happy'} squash={p === 0 ? bounce(t, 0.5, 0).squash : 0} />
          </div>
          <Pop at={v(12.7)} style={{...center, left: 0, right: 0, top: 640}}>
            <BigText size={230} color={C.yellow} stroke={C.red}>
              יַאלְלָה!
            </BigText>
          </Pop>
          <Confetti at={sEnd} count={120} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* simple circle-wipe transition overlay drawn at the start of each scene */
export const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(frame, [0, 0.45 * fps], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  if (p >= 1) return null;
  const r = (1 - p) * 1300;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="1920" height="1080">
        <defs>
          <mask id="m">
            <rect width="1920" height="1080" fill="white" />
            <circle cx="960" cy="540" r={1300 - r} fill="black" />
          </mask>
        </defs>
        <rect width="1920" height="1080" fill={C.orange} mask="url(#m)" />
      </svg>
    </AbsoluteFill>
  );
};
