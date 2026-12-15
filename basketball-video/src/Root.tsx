import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ball, bounce, C} from './parts';
import {FactsScene, HistoryScene, IntroScene, LEAD, OutroScene, Wipe} from './scenes';
import {HowToScene, IsraelStarsScene, PointsScene, WordsScene, WorldStarsScene} from './scenes2';

const FPS = 30;

export type Props = {presenters: string[]; namesVo: string | null; namesVoSec: number; nameTimes: number[]};

type Sfx = [number, string, number?]; // [sec in scene, file, volume]
type SceneDef = {id: string; vo: string | null; dur: number; el: React.ReactNode; sfx: Sfx[]};

const v = (t: number) => t + LEAD;

const buildScenes = (p: Props): SceneDef[] => {
  const namesAt = v(4.8);
  const introDur = namesAt + Math.max(4.2, p.namesVoSec + 1.4);
  return [
    {
      id: 'intro',
      vo: 'vo/loud/01_intro.wav',
      dur: introDur,
      el: <IntroScene presenters={p.presenters} namesAt={namesAt} nameTimes={p.nameTimes} />,
      sfx: [
        [0.3, 'bounce'], [0.85, 'bounce'], [1.4, 'bounce'], [1.95, 'bounce'], [2.5, 'bounce'], [3.05, 'bounce'],
        [v(3.6), 'whoosh'], [v(4.5), 'swish'], [v(4.55), 'cheer', 0.5], [namesAt, 'whoosh'],
        ...p.presenters.map((_, i): Sfx => [namesAt + 0.3 + (p.nameTimes[i] ?? 0.2 + i * 0.35), 'pop']),
      ],
    },
    {
      id: 'history',
      vo: 'vo/loud/02_history.wav',
      dur: 23.33 + LEAD + 0.9,
      el: <HistoryScene />,
      sfx: [[0.1, 'whoosh'], [v(1.9), 'drumroll', 0.5], [v(6.1), 'whoosh'], [v(10.9), 'boing'], [v(12.4), 'pop'], [v(14.8), 'cheer', 0.6], [v(17), 'whoosh'], [v(18.2), 'boing']],
    },
    {
      id: 'howto',
      vo: 'vo/loud/03_howto.wav',
      dur: 17.71 + LEAD + 0.9,
      el: <HowToScene />,
      sfx: [[0.1, 'whoosh'], [v(3.9), 'pop'], [v(5.6), 'ding', 0.5], [v(9.4), 'buzzer', 0.35], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i): Sfx => [v(11.4) + i * 0.4, 'bounce', 0.5]), [v(16.2), 'whoosh']],
    },
    {
      id: 'points',
      vo: 'vo/loud/04_points.wav',
      dur: 18.36 + LEAD + 0.9,
      el: <PointsScene />,
      sfx: [[0.1, 'whoosh'], [v(2), 'pop'], [v(5.8), 'pop'], [v(6.2), 'cheer', 0.5], [v(8.5), 'pop'], [v(12.5), 'whoosh'], [v(15), 'ding', 0.5], [v(16.2), 'boing']],
    },
    {
      id: 'words',
      vo: 'vo/loud/05_words.wav',
      dur: 20.85 + LEAD + 0.9,
      el: <WordsScene />,
      sfx: [[0.1, 'whoosh'], [v(2.5), 'whoosh'], [v(5.7), 'whoosh'], [v(9.3), 'whoosh'], [v(12.4), 'whoosh'], [v(13.7), 'pop'], [v(13.85), 'pop'], [v(14), 'pop'], [v(14.15), 'pop'], [v(14.8), 'ding', 0.4], [v(18.1), 'ding', 0.4]],
    },
    {
      id: 'world',
      vo: 'vo/loud/06_world.wav',
      dur: 15.15 + LEAD + 0.9,
      el: <WorldStarsScene />,
      sfx: [[0.1, 'whoosh'], [v(1.8), 'whoosh'], [v(2.3), 'cheer', 0.35], [v(5.2), 'whoosh'], [v(10.3), 'whoosh'], [v(11), 'swish']],
    },
    {
      id: 'israel',
      vo: 'vo/loud/07_israel.wav',
      dur: 17.79 + LEAD + 0.9,
      el: <IsraelStarsScene />,
      sfx: [[0.1, 'whoosh'], [v(2.9), 'whoosh'], [v(8.4), 'cheer', 0.6], [v(10.2), 'whoosh'], [v(13.5), 'whoosh']],
    },
    {
      id: 'facts',
      vo: 'vo/loud/08_facts.wav',
      dur: 17.71 + LEAD + 0.9,
      el: <FactsScene />,
      sfx: [[0.1, 'whoosh'], [v(4.5), 'drumroll', 0.5], [v(6.2), 'buzzer', 0.3], [v(7.1), 'boing'], [v(8.2), 'whoosh'], [v(11.6), 'cheer', 0.6], [v(13.3), 'whoosh'], [v(16.8), 'boing']],
    },
    {
      id: 'outro',
      vo: 'vo/loud/09_outro.wav',
      dur: 13.24 + LEAD + 2.6,
      el: <OutroScene />,
      sfx: [[0.1, 'whoosh'], [v(1.3), 'ding', 0.35], [v(3.2), 'ding', 0.35], [v(4.3), 'ding', 0.35], [v(5.8), 'ding', 0.35], [v(7.9), 'whoosh'], [v(12.6), 'whoosh'], [v(13.4), 'swish'], [v(13.45), 'cheer', 0.8], [v(13.5), 'buzzer', 0.3]],
    },
  ];
};

const timeline = (p: Props) => {
  let at = 0;
  return buildScenes(p).map((s) => {
    const from = Math.round(at * FPS);
    const len = Math.round(s.dur * FPS);
    at += s.dur;
    return {...s, from, len};
  });
};

// narration lengths (seconds) of the loudness-normalized files in public/vo/loud
const VO_SEC: Record<string, number> = {
  '01_intro': 4.96, '01b_names': 4.8, '02_history': 23.28, '03_howto': 17.68, '04_points': 18.32,
  '05_words': 20.8, '06_world': 15.12, '07_israel': 17.76, '08_facts': 17.68, '09_outro': 13.2,
};
const voSec = (path: string) => VO_SEC[path.replace(/^.*\//, '').replace(/\.\w+$/, '')] ?? 0;

const speechRanges = (p: Props, tl: ReturnType<typeof timeline>): [number, number][] => {
  const r: [number, number][] = tl
    .filter((s) => s.vo)
    .map((s) => {
      const a = s.from + Math.round(LEAD * FPS);
      return [a, a + Math.round(voSec(s.vo as string) * FPS)];
    });
  if (p.namesVo) {
    const a = tl[0].from + Math.round((v(4.8) + 0.3) * FPS);
    r.push([a, a + Math.round(p.namesVoSec * FPS)]);
  }
  return r;
};

const MUSIC_UNDER_SPEECH = 0.07;
const MUSIC_GAP = 0.15;
const musicVolume = (f: number, speech: [number, number][]) => {
  // distance (frames) to the nearest narration; fade over 12 frames
  let d = Infinity;
  for (const [a, b] of speech) {
    if (f >= a && f <= b) return MUSIC_UNDER_SPEECH;
    d = Math.min(d, f < a ? a - f : f - b);
  }
  const k = Math.min(1, d / 12);
  return MUSIC_UNDER_SPEECH + (MUSIC_GAP - MUSIC_UNDER_SPEECH) * k;
};

const totalFrames = (p: Props) => timeline(p).reduce((a, s) => a + s.len, 0);

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const p = frame / durationInFrames;
  const b = bounce(frame / fps, 0.5, 28);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 22, height: 14, borderRadius: 7, background: 'rgba(0,0,0,0.25)'}}>
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 7, background: C.yellow}} />
      <div style={{position: 'absolute', right: `calc(${p * 100}% - 22px)`, top: -36 + b.y}}>
        <Ball size={46} face={false} rotate={-frame * 8} />
      </div>
    </div>
  );
};

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const faces = [
      new FontFace('Rubik', `url(${staticFile('fonts/rubik-hebrew-700-normal.woff2')})`, {weight: '700', unicodeRange: 'U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F'}),
      new FontFace('Rubik', `url(${staticFile('fonts/rubik-latin-700-normal.woff2')})`, {weight: '700'}),
      new FontFace('Rubik', `url(${staticFile('fonts/rubik-hebrew-500-normal.woff2')})`, {weight: '500', unicodeRange: 'U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F'}),
      new FontFace('Rubik', `url(${staticFile('fonts/rubik-latin-500-normal.woff2')})`, {weight: '500'}),
      new FontFace('Heebo', `url(${staticFile('fonts/heebo-hebrew-700-normal.woff2')})`, {weight: '700'}),
    ];
    Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff))))
      .then(() => continueRender(handle))
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
};

export const BasketballVideo: React.FC<Props> = (p) => {
  useFonts();
  const tl = timeline(p);
  const intro = tl[0];
  const speech = speechRanges(p, tl);
  return (
    <AbsoluteFill style={{background: C.orange}}>
      {/* music bed: quiet, ducks further under the narration */}
      <Audio src={staticFile('music/banana.mp3')} loop volume={(f) => musicVolume(f, speech)} />
      {tl.map((s, i) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len} name={s.id}>
          {s.el}
          {i > 0 && <Wipe />}
          {s.vo && (
            <Sequence from={Math.round(LEAD * FPS)}>
              <Audio src={staticFile(s.vo)} volume={1} />
            </Sequence>
          )}
          {s.sfx.map(([sec, f, vol], j) => (
            <Sequence key={j} from={Math.round(sec * FPS)} durationInFrames={Math.round(2.5 * FPS)}>
              <Audio src={staticFile(`sfx/${f}.wav`)} volume={f === 'whoosh' ? 0.22 : (vol ?? 0.45)} />
            </Sequence>
          ))}
        </Sequence>
      ))}
      {p.namesVo && (
        <Sequence from={intro.from + Math.round((v(4.8) + 0.3) * FPS)}>
          <Audio src={staticFile(p.namesVo)} />
        </Sequence>
      )}
      <Progress />
    </AbsoluteFill>
  );
};

const defaultProps: Props = {
  presenters: ['ארד', 'ניל', 'יאיר', 'ברי'],
  namesVo: 'vo/loud/01b_names.wav',
  namesVoSec: 4.8,
  nameTimes: [1.81, 2.45, 3.2, 3.95],
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Basketball"
    component={BasketballVideo}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={defaultProps}
    calculateMetadata={({props}) => ({durationInFrames: totalFrames(props)})}
  />
);
