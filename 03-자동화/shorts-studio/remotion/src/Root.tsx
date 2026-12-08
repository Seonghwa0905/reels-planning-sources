import React from 'react';
import {Composition} from 'remotion';
import {Short, ShortProps, totalFrames} from './Short';

const sample: ShortProps = {
  fps: 30,
  band: {l1: '라면을 우주에서', l2: '끓이면 어떻게 될까?'},
  scenes: [],
  sfx: {whoosh: '', pop: ''},
  music: '',
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30}
    defaultProps={sample}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(30, totalFrames(props)),
      fps: props.fps,
    })}
  />
);
