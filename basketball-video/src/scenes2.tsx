import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {Ball, BigText, C, Card, clamp, Confetti, Court, FONT, Pop, Sunburst, useSec, useSpringAt} from './parts';
import {DoodleArrow, DoodleCircle, DoodleStars, DrawPath, FootFrame, Stick, StickPass} from './footage';
import {LEAD, PointsScene as PointsAnim, WordsScene as WordsAnim} from './scenes';

const v = (t: number) => t + LEAD;
const FX = 90; // footage frame x
const FY = 110;
const FW = 640;
const PANEL: React.CSSProperties = {position: 'absolute', left: 800, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center'};

const Title: React.FC<{at: number; children: React.ReactNode; top?: number; size?: number}> = ({at, children, top = 50, size = 100}) => (
  <Pop at={at} style={{...PANEL, top}}>
    <BigText size={size} color={C.yellow}>
      {children}
    </BigText>
  </Pop>
);

/* ================================================================== */
/* HOW TO PLAY                                                         */
/* ================================================================== */
export const HowToScene: React.FC = () => {
  const t = useSec();
  const noRun = t > v(9.2) && t < v(11.4);
  const part1 = t < v(9.2);
  const dribble = t >= v(11.4) && t < v(16.2);
  const pass = t >= v(16.2);
  return (
    <AbsoluteFill>
      <Court />
      {part1 && (
        <>
          <FootFrame
            x={FX}
            y={FY}
            w={FW}
            enterAt={0}
            clips={[
              {src: 'v1', from: 0, at: 0, dur: 5.2, label: '5 נֶגֶד 5', color: C.blue},
              {src: 'v0', from: 100, at: 5.2, dur: 4.6, label: '5 נֶגֶד 5', color: C.blue},
            ]}
          >
            <DoodleStars x={80} y={20} at={v(3.9)} />
            <DoodleArrow x1={30} y1={100} x2={55} y2={30} bend={-10} at={v(5.6)} color={C.yellow} />
          </FootFrame>
          <Title at={v(0.1)}>אֵיךְ מְשַׂחֲקִים?</Title>
          <Pop at={v(3.9)} style={{...PANEL, top: 230}}>
            <Card color={C.yellow} style={{padding: '4px 40px'}}>
              <div style={{fontSize: 100, fontWeight: 700, color: C.ink}}>5 נֶגֶד 5</div>
            </Card>
          </Pop>
          <div style={{...PANEL, top: 420, flexDirection: 'row', justifyContent: 'center', gap: 0}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Pop key={`o${i}`} at={v(3.7) + i * 0.1}>
                <Stick pose="stand" size={130} color={C.orangeDark} seed={i} ball={false} />
              </Pop>
            ))}
            <div style={{width: 30}} />
            {[0, 1, 2, 3, 4].map((i) => (
              <Pop key={`b${i}`} at={v(4.2) + i * 0.1}>
                <Stick pose="stand" size={130} color={C.blue} seed={i + 5} ball={false} />
              </Pop>
            ))}
          </div>
          <Pop at={v(5.6)} from="up" style={{...PANEL, top: 700}}>
            <Card style={{padding: '6px 34px'}}>
              <div style={{fontSize: 70, fontWeight: 700, color: C.ink}}>🎯 הַמַּטָּרָה: לְהַכְנִיס סַל!</div>
            </Card>
          </Pop>
        </>
      )}
      {noRun && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 760, top: 300}}>
            <Stick pose="run" size={360} />
          </div>
          <div style={{position: 'absolute', left: 900, top: 380}}>
            <Ball size={110} mood="wow" />
          </div>
          <Pop at={v(9.4)} style={{position: 'absolute', left: 700, top: 260}}>
            <svg width="460" height="460" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke={C.red} strokeWidth="9" />
              <path d="M19 19 L81 81" stroke={C.red} strokeWidth="9" />
            </svg>
          </Pop>
          <Pop at={v(9.6)} style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center'}}>
            <Card color={C.red} style={{padding: '6px 34px'}}>
              <div style={{fontSize: 76, fontWeight: 700, color: 'white'}}>אָסוּר לָרוּץ עִם הַכַּדּוּר בַּיָּד!</div>
            </Card>
          </Pop>
        </AbsoluteFill>
      )}
      {(dribble || pass) && (
        <FootFrame
          x={FX}
          y={FY}
          w={FW}
          enterAt={v(11.4)}
          clips={[
            {src: 'v0', from: 45.5, at: v(11.4), dur: 4.8, label: 'מְכַדְרְרִים', color: C.green},
            {src: 'v0', from: 61, at: v(16.2), dur: 3, label: 'מוֹסְרִים', color: C.sky},
          ]}
        >
          <DrawPath d="M75 40 l0 25 m-4 -6 l4 6 l4 -6 M85 65 l0 -25 m-4 6 l4 -6 l4 6" at={v(11.9)} until={v(16.2)} color={C.yellow} />
          <DoodleArrow x1={20} y1={70} x2={75} y2={55} bend={-25} at={v(16.6)} color={C.yellow} />
        </FootFrame>
      )}
      {dribble && (
        <>
          <Pop at={v(11.6)} style={{...PANEL, top: 120}}>
            <Card color={C.green} style={{padding: '6px 40px'}}>
              <div style={{fontSize: 100, fontWeight: 700, color: 'white'}}>מְכַדְרְרִים ⬇️⬆️</div>
            </Card>
          </Pop>
          <Pop at={v(11.9)} style={{...PANEL, top: 380}}>
            <Stick pose="dribble" size={500} />
          </Pop>
        </>
      )}
      {pass && (
        <>
          <Pop at={v(16.3)} style={{...PANEL, top: 120}}>
            <Card color={C.sky} style={{padding: '6px 40px'}}>
              <div style={{fontSize: 100, fontWeight: 700, color: 'white'}}>מוֹסְרִים לְחָבֵר! 🤝</div>
            </Card>
          </Pop>
          <Pop at={v(16.4)} style={{...PANEL, top: 450}}>
            <StickPass size={300} />
          </Pop>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* POINTS                                                              */
/* ================================================================== */
const PointRow: React.FC<{at: number; value: string; label: string; color: string; hi: boolean}> = ({at, value, label, color, hi}) => {
  const t = useSec();
  return (
    <Pop at={at} from="right">
      <div style={{transform: `scale(${hi ? 1.06 : 0.9}) rotate(${hi ? Math.sin(t * 9) * 1.5 : 0}deg)`, opacity: hi ? 1 : 0.75}}>
        <Card color={color} style={{width: 900, display: 'flex', alignItems: 'center', gap: 40, padding: '6px 40px'}}>
          <div style={{fontSize: 170, fontWeight: 700, color: 'white', WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05, width: 140, textAlign: 'center'}}>
            {value}
          </div>
          <div style={{fontSize: 76, fontWeight: 700, color: C.ink}}>{label}</div>
        </Card>
      </div>
    </Pop>
  );
};

export const PointsScene: React.FC = () => {
  const t = useSec();
  if (t > v(12.5)) return <PointsAnim />;
  const hi = (a: number, b: number) => t >= v(a) && t < v(b);
  return (
    <AbsoluteFill>
      <Sunburst c1={C.purple} c2="#A78BFA" />
      <FootFrame
        x={FX}
        y={FY}
        w={FW}
        clips={[
          {src: 'v2', from: 16.8, at: 0, dur: v(5.8), label: '2 נְקֻדּוֹת', color: C.orange},
          {src: 'v2', from: 25.4, at: v(5.8), dur: 2.7, label: '3 נְקֻדּוֹת! 🔥', color: C.pink},
          {src: 'v1', from: 21, at: v(8.5), dur: 4.6, label: 'עוֹנְשִׁין = 1', color: C.green},
        ]}
      >
        <DrawPath d="M5 95 Q50 40 95 95" at={v(5.9)} until={v(8.5)} color={C.yellow} width={1.4} />
        <DoodleStars x={50} y={30} at={v(7.6)} until={v(8.5)} />
        <DoodleCircle cx={50} cy={60} r={14} at={v(9.2)} color={C.yellow} />
      </FootFrame>
      <Title at={v(0.1)}>כַּמָּה שָׁוֶה סַל?</Title>
      <div style={{...PANEL, top: 250, gap: 36}}>
        <PointRow at={v(2.0)} value="2" label="סַל רָגִיל" color={C.orange} hi={hi(2, 5.8)} />
        <PointRow at={v(5.8)} value="3" label="שְׁלָשָׁה, מֵרָחוֹק! 🔥" color={C.pink} hi={hi(5.8, 8.5)} />
        <PointRow at={v(8.5)} value="1" label="זְרִיקַת עוֹנְשִׁין" color={C.green} hi={hi(8.5, 13)} />
      </div>
      <Confetti at={v(7.9)} count={50} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* CHAMPION WORDS                                                      */
/* ================================================================== */
const WordRow: React.FC<{at: number; word: string; desc: string; color: string; pose: 'pass' | 'jump' | 'block'; hi: boolean}> = ({at, word, desc, color, pose, hi}) => (
  <Pop at={at} from="right">
    <div style={{transform: `scale(${hi ? 1.04 : 0.92})`, opacity: hi ? 1 : 0.75}}>
      <Card color={color} style={{width: 1000, display: 'flex', alignItems: 'center', gap: 26, padding: '8px 30px'}}>
        <div style={{width: 170, height: 190, display: 'flex', justifyContent: 'center', overflow: 'visible'}}>
          {pose === 'pass' ? <StickPass size={110} /> : <Stick pose={pose} size={190} />}
        </div>
        <div>
          <div style={{fontSize: 96, fontWeight: 700, color: 'white', WebkitTextStroke: `5px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{word}</div>
          <div style={{fontSize: 52, fontWeight: 700, color: C.ink}}>{desc}</div>
        </div>
      </Card>
    </div>
  </Pop>
);

export const WordsScene: React.FC = () => {
  const t = useSec();
  if (t > v(12.3)) return <WordsAnim />;
  const hi = (a: number, b: number) => t >= v(a) && t < v(b);
  return (
    <AbsoluteFill>
      <Sunburst c1={C.green} c2="#4ADE80" />
      <FootFrame
        x={FX}
        y={FY}
        w={FW}
        clips={[
          {src: 'v0', from: 103.6, at: 0, dur: v(5.7), label: 'אַסִּיסְט 🤝', color: C.sky},
          {src: 'v0', from: 56, at: v(5.7), dur: 3.6, label: 'רִיבָּאוּנְד', color: C.orange},
          {src: 'v2', from: 22.2, at: v(9.3), dur: 3.2, label: 'יָדַיִם לְמַעְלָה! ✋', color: C.red},
        ]}
      >
        <DoodleArrow x1={20} y1={60} x2={70} y2={25} bend={-20} at={v(3.2)} until={v(5.7)} color={C.yellow} />
        <DoodleCircle cx={50} cy={45} r={16} at={v(6)} until={v(9.3)} />
        <DrawPath d="M70 15 l6 -6 M78 22 l8 -3 M62 10 l2 -8" at={v(10)} color={C.yellow} />
      </FootFrame>
      <Title at={v(0.1)} size={92}>
        🏆 מִלִּים שֶׁל אַלּוּפִים
      </Title>
      <div style={{...PANEL, top: 210, gap: 26}}>
        <WordRow at={v(2.5)} word="אַסִּיסְט" desc="מְסִירָה לְחָבֵר שֶׁקּוֹלֵעַ" color={C.sky} pose="pass" hi={hi(2.5, 5.7)} />
        <WordRow at={v(5.7)} word="רִיבָּאוּנְד" desc="תּוֹפְסִים כַּדּוּר שֶׁלֹּא נִכְנַס" color={C.orange} pose="jump" hi={hi(5.7, 9.3)} />
        <WordRow at={v(9.3)} word="חֲסִימָה" desc="עוֹצְרִים אֶת הַזְּרִיקָה!" color={C.red} pose="block" hi={hi(9.3, 13)} />
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* STARS                                                               */
/* ================================================================== */
const Jersey: React.FC<{color: string; num: number | string; size?: number}> = ({color, num, size = 150}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <path d="M50 20 L80 10 Q100 34 120 10 L150 20 L190 60 L160 85 L150 75 L150 200 L50 200 L50 75 L40 85 L10 60 Z" fill={color} stroke={C.ink} strokeWidth="8" />
    <text x="100" y="150" textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize="84" fill="white" stroke={C.ink} strokeWidth="4" paintOrder="stroke">
      {num}
    </text>
  </svg>
);

const StarRow: React.FC<{at: number; name: string; fact: string; color: string; num: number | string; badge: string; hi: boolean}> = ({at, name, fact, color, num, badge, hi}) => {
  const t = useSec();
  return (
    <Pop at={at} from="right">
      <div style={{transform: `scale(${hi ? 1.05 : 0.9})`, opacity: hi ? 1 : 0.7}}>
        <Card color="white" style={{width: 1000, display: 'flex', alignItems: 'center', gap: 30, padding: '10px 30px', position: 'relative', boxShadow: `0 14px 0 ${C.ink}${hi ? `, 0 0 40px ${C.yellow}` : ''}`}}>
          <Jersey color={color} num={num} size={150} />
          <div style={{flex: 1}}>
            <div style={{fontSize: 78, fontWeight: 700, color: C.ink, lineHeight: 1.1}}>{name}</div>
            <div style={{fontSize: 50, fontWeight: 700, color: C.blue}}>{fact}</div>
          </div>
          <div style={{fontSize: 96, transform: `rotate(${Math.sin(t * 3) * 12}deg)`}}>{badge}</div>
        </Card>
      </div>
    </Pop>
  );
};

export const WorldStarsScene: React.FC = () => {
  const t = useSec();
  const hi = (a: number, b: number) => t >= a && t < b;
  const J = v(1.8),
    L = v(5.2),
    S = v(10.3);
  const jordanS = useSpringAt(J, {damping: 10});
  const jordanOut = interpolate(t, [L - 0.3, L], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Sunburst c1={C.blue} c2="#2B4FB8" />
      {/* Jordan: no footage, an animated jersey with 6 trophies */}
      {t < L && (
        <div style={{position: 'absolute', left: FX + 20, top: 170, transform: `scale(${jordanS * jordanOut}) rotate(${(1 - jordanS) * -20}deg)`}}>
          <Card color={C.red} style={{width: 580, height: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Jersey color="white" num={23} size={360} />
            <div style={{display: 'flex', gap: 6, marginTop: 20, direction: 'rtl'}}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Pop key={i} at={J + 0.9 + i * 0.12}>
                  <span style={{fontSize: 70}}>🏆</span>
                </Pop>
              ))}
            </div>
          </Card>
        </div>
      )}
      <FootFrame
        x={FX}
        y={FY}
        w={FW}
        enterAt={L - 0.2}
        clips={[
          {src: 'v0', from: 28, at: L - 0.2, dur: S - L + 0.2, label: "לֶבְּרוֹן ג'יימְס", color: C.purple},
          {src: 'v0', from: 33, at: S, dur: 6.5, label: 'סְטֶף קָרִי', color: C.sky},
        ]}
      >
        <DoodleStars x={75} y={20} at={L + 1} until={S} />
        <DrawPath d="M10 95 Q50 45 90 95" at={S + 1} color={C.yellow} width={1.4} />
        <DoodleStars x={50} y={30} at={S + 2.2} />
      </FootFrame>
      <Title at={v(0.1)} size={92}>
        ⭐ כּוֹכְבֵי הָעוֹלָם ⭐
      </Title>
      <div style={{...PANEL, top: 230, gap: 30}}>
        <StarRow at={J} name="מַייקְל ג'וֹרְדָן" fact="6 אֲלִיפֻיּוֹת NBA" color={C.red} num={23} badge="🏆" hi={hi(J, L)} />
        <StarRow at={L} name="לֶבְּרוֹן ג'יימְס" fact="הֲכִי הַרְבֵּה נְקֻדּוֹת בַּהִיסְטוֹרְיָה" color={C.purple} num={23} badge="👑" hi={hi(L, S)} />
        <StarRow at={S} name="סְטֶף קָרִי" fact="מֶלֶךְ הַשְּׁלָשׁוֹת" color={C.sky} num={30} badge="🎯" hi={hi(S, 99)} />
      </div>
    </AbsoluteFill>
  );
};

export const IsraelStarsScene: React.FC = () => {
  const t = useSec();
  const B = v(2.9),
    K = v(10.2),
    D = v(13.5);
  const hi = (a: number, b: number) => t >= a && t < b;
  const bubble = useSpringAt(v(8.4), {damping: 8, stiffness: 170});
  const bubbleOut = interpolate(t, [K - 0.3, K], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'white'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, height: 50, background: '#0038B8'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, height: 50, background: '#0038B8'}} />
      <FootFrame
        x={FX}
        y={FY}
        w={FW}
        clips={[
          {src: 'v1', from: 6, at: 0, dur: K, label: 'מַכַּבִּי תֵּל אָבִיב', color: C.yellow},
          {src: 'v2', from: 0, at: K, dur: 9, label: 'כַּדּוּרְסַל יִשְׂרְאֵלִי 🇮🇱', color: '#0038B8'},
        ]}
      >
        <DoodleStars x={20} y={20} at={v(8.6)} until={K} />
        <DoodleStars x={80} y={30} at={v(8.8)} until={K} />
      </FootFrame>
      {t > v(8.4) && t < K && (
        <div style={{position: 'absolute', left: 260, top: 470, transform: `scale(${bubble * bubbleOut}) rotate(-4deg)`, transformOrigin: '0% 100%'}}>
          <Card color={C.yellow} style={{padding: '16px 44px', borderRadius: 60}}>
            <div style={{fontSize: 92, fontWeight: 700, color: C.ink}}>"אֲנַחְנוּ עַל הַמַּפָּה!"</div>
          </Card>
        </div>
      )}
      <Pop at={v(0.1)} style={{...PANEL, top: 110}}>
        <BigText size={90} color="#0038B8" stroke="white" style={{textShadow: 'none', WebkitTextStroke: '0px'}}>
          🇮🇱 הַכּוֹכָבִים שֶׁלָּנוּ 🇮🇱
        </BigText>
      </Pop>
      <div style={{...PANEL, top: 280, gap: 30}}>
        <StarRow at={B} name="טַל בְּרוֹדִי" fact="הַקַּפְּטֶן שֶׁל מַכַּבִּי תֵּל אָבִיב" color={C.yellow} num={6} badge="🗺️" hi={hi(B, K)} />
        <StarRow at={K} name="עָמְרִי כַּסְפִּי" fact="הַיִּשְׂרְאֵלִי הָרִאשׁוֹן בַּ-NBA" color={C.sky} num={18} badge="🥇" hi={hi(K, D)} />
        <StarRow at={D} name="דֶּנִי אַבְדִּיָּה" fact="מְשַׂחֵק הַיּוֹם בַּ-NBA" color="#0038B8" num={8} badge="🇮🇱" hi={hi(D, 99)} />
      </div>
    </AbsoluteFill>
  );
};

