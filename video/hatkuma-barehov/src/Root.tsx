import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Video';
import data from './data.json';
export const RemotionRoot: React.FC = () => (
  <Composition id="main" component={Main} durationInFrames={Math.ceil(data.duration * 30)} fps={30} width={1080} height={1920} />
);
