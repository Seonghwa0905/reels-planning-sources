// 과학 쇼츠 모션 편집. 레이아웃은 assets/edit_guide.md 와 같습니다.
// 0~495 검정 제목 띠 / 495~1575 그림(1080x1080) / 자막 중심 y=1330 / 라벨 y=590
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type Chunk = {text: string; start: number; end: number; kw: string};
export type Scene = {
  img: string;
  audio: string;
  dur: number; // 초 (여백 포함)
  label: string;
  chunks: Chunk[];
  number: string; // 예: "100℃", "1,000배", "" (없음)
};
export type ShortProps = {
  fps: number;
  band: {l1: string; l2: string};
  scenes: Scene[];
  sfx: {whoosh: string; pop: string};
  music: string;
};

const PINK = '#FD519D';
const LABEL_PINK = '#FF88C0';
const WHITE = '#FDFCFC';
const BAND_H = 495;
const IMG = 1080;
const SUB_Y = 1330;
const LABEL_Y = 590;

export const sceneFrames = (s: Scene, fps: number) => Math.max(1, Math.round(s.dur * fps));
export const totalFrames = (p: ShortProps) => p.scenes.reduce((a, s) => a + sceneFrames(s, p.fps), 0);

const fontFaces = `
@font-face { font-family: 'P'; font-weight: 800; src: url('${staticFile('fonts/Pretendard-ExtraBold.otf')}'); }
@font-face { font-family: 'P'; font-weight: 700; src: url('${staticFile('fonts/Pretendard-Bold.otf')}'); }
`;

// ------------------------------------------------------------ 상단 제목 띠 + 진행 바
const Band: React.FC<{l1: string; l2: string; total: number}> = ({l1, l2, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = (delay: number) => spring({frame: frame - delay, fps, config: {damping: 12, mass: 0.6}});
  const longest = Math.max(l1.length, l2.length, 1);
  const size = Math.min(104, Math.floor(980 / longest));
  const line = (t: string, color: string, delay: number) => (
    <div
      style={{
        color,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.18,
        transform: `scale(${0.6 + 0.4 * pop(delay)})`,
        opacity: Math.min(1, pop(delay) * 1.5),
        whiteSpace: 'nowrap',
      }}
    >
      {t}
    </div>
  );
  return (
    <AbsoluteFill style={{height: BAND_H, background: '#000', justifyContent: 'center', alignItems: 'center', paddingTop: 40}}>
      {l1 ? line(l1, WHITE, 0) : null}
      {l2 ? line(l2, PINK, 5) : null}
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: '100%', background: '#222'}} />
      <div
        style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: `${(100 * frame) / Math.max(total, 1)}%`, background: PINK}}
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 그림: 줌 펀치 등장 + 켄번스 + 핵심어 순간 흔들림
const Picture: React.FC<{src: string; idx: number; frames: number; kwStart: number}> = ({src, idx, frames, kwStart}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = interpolate(frame, [0, 8], [1.28, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const drift = interpolate(frame, [0, frames], [1, 1.12], {extrapolateRight: 'clamp'});
  const dir = idx % 2 === 0 ? 1 : -1;
  const panX = interpolate(frame, [0, frames], [-25 * dir, 25 * dir], {extrapolateRight: 'clamp'});
  const panY = interpolate(frame, [0, frames], [10, -10], {extrapolateRight: 'clamp'});
  let bump = 0;
  let shake = 0;
  if (kwStart >= 0) {
    const k = frame - kwStart;
    bump = 0.05 * spring({frame: k, fps, config: {damping: 9}}) * interpolate(k, [0, 18], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    shake = k >= 0 && k < 6 ? Math.sin(k * 2.4) * 10 * (1 - k / 6) : 0;
  }
  const flash = interpolate(frame, [0, 5], [0.55, 0], {extrapolateRight: 'clamp'});
  const blur = interpolate(frame, [0, 6], [8, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: BAND_H, left: 0, width: IMG, height: IMG, overflow: 'hidden', background: '#000'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: IMG,
          height: IMG,
          objectFit: 'cover',
          transform: `translate(${panX + shake}px, ${panY}px) scale(${enter * drift + bump})`,
          filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        }}
      />
      {/* 자막 가독성: 아래쪽만 살짝 어둡게 */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
    </div>
  );
};

// ------------------------------------------------------------ 강조 라벨 (위에서 떨어지듯)
const Label: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!text) return null;
  const s = spring({frame: frame - 4, fps, config: {damping: 11, mass: 0.7}});
  return (
    <div style={{position: 'absolute', top: LABEL_Y - 60, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          background: 'rgba(0,0,0,0.88)',
          color: LABEL_PINK,
          fontSize: 72,
          fontWeight: 800,
          padding: '10px 34px',
          borderRadius: 18,
          transform: `translateY(${(1 - s) * -80}px) rotate(${(1 - s) * -6}deg)`,
          opacity: Math.min(1, s * 2),
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ 자막: 덩어리마다 톡 튀어나옴, 핵심어는 핑크
const renderRich = (text: string, kw: string) => {
  if (!kw || !text.includes(kw)) return text;
  const i = text.indexOf(kw);
  return (
    <>
      {text.slice(0, i)}
      <span style={{color: PINK}}>{kw}</span>
      {text.slice(i + kw.length)}
    </>
  );
};

const Subtitle: React.FC<{chunks: Chunk[]}> = ({chunks}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let cur = -1;
  chunks.forEach((c, i) => {
    if (t >= c.start) cur = i;
  });
  if (cur < 0) return null;
  const c = chunks[cur];
  const local = frame - Math.round(c.start * fps);
  const s = spring({frame: local, fps, config: {damping: 10, mass: 0.5, stiffness: 180}});
  const isKw = !!c.kw && c.text.includes(c.kw);
  const size = isKw ? 96 : 88;
  return (
    <div style={{position: 'absolute', top: SUB_Y - 70, width: '100%', display: 'flex', justifyContent: 'center', padding: '0 50px'}}>
      <div
        style={{
          color: WHITE,
          fontSize: size,
          fontWeight: 800,
          textAlign: 'center',
          lineHeight: 1.2,
          WebkitTextStroke: '14px #000',
          paintOrder: 'stroke fill',
          textShadow: '0 6px 18px rgba(0,0,0,0.6)',
          transform: `translateY(${(1 - s) * 30}px) scale(${0.7 + 0.3 * s})`,
        }}
      >
        {renderRich(c.text, c.kw)}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ 큰 숫자 카운터
const parseNumber = (raw: string) => {
  const m = raw.match(/^(\D*?)([\d][\d,.]*)(.*)$/);
  if (!m) return null;
  const digits = m[2].replace(/,/g, '');
  const value = parseFloat(digits);
  if (!isFinite(value)) return null;
  const decimals = digits.includes('.') ? digits.split('.')[1].length : 0;
  return {pre: m[1], value, post: m[3], decimals, comma: m[2].includes(',')};
};

const Counter: React.FC<{raw: string}> = ({raw}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = parseNumber(raw);
  const appear = spring({frame: frame - 3, fps, config: {damping: 10}});
  const COUNT = Math.round(0.9 * fps);
  let text = raw;
  let landed = 0;
  if (n) {
    const p = interpolate(frame - 3, [0, COUNT], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    const v = n.value * p;
    const fixed = v.toFixed(n.decimals);
    const shown = n.comma ? Number(fixed).toLocaleString('en-US', {minimumFractionDigits: n.decimals, maximumFractionDigits: n.decimals}) : fixed;
    text = `${n.pre}${shown}${n.post}`;
    landed = spring({frame: frame - 3 - COUNT, fps, config: {damping: 8}});
  }
  const size = Math.min(220, Math.floor(1700 / Math.max(raw.length, 1)));
  return (
    <div style={{position: 'absolute', top: BAND_H + 300, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          color: PINK,
          fontSize: size,
          fontWeight: 800,
          WebkitTextStroke: '16px #fff',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 30px rgba(0,0,0,0.5)',
          transform: `scale(${(0.4 + 0.6 * appear) * (1 + 0.12 * landed * Math.max(0, 1 - (frame - 3 - COUNT) / 12))})`,
          opacity: Math.min(1, appear * 2),
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ 한 장면
const SceneView: React.FC<{s: Scene; idx: number; frames: number; sfx: ShortProps['sfx']}> = ({s, idx, frames, sfx}) => {
  const {fps} = useVideoConfig();
  const kwChunk = s.chunks.find((c) => c.kw && c.text.includes(c.kw));
  const kwStart = kwChunk && !s.number ? Math.round(kwChunk.start * fps) : -1;
  return (
    <AbsoluteFill>
      <Picture src={s.img} idx={idx} frames={frames} kwStart={kwStart} />
      {s.number ? <Counter raw={s.number} /> : null}
      <Label text={s.label} />
      <Subtitle chunks={s.chunks} />
      {s.audio ? <Audio src={staticFile(s.audio)} /> : null}
      {idx > 0 && sfx.whoosh ? <Audio src={staticFile(sfx.whoosh)} volume={0.35} /> : null}
      {s.number && sfx.pop ? (
        <Sequence from={3 + Math.round(0.9 * fps)} durationInFrames={Math.round(0.5 * fps)} layout="none">
          <Audio src={staticFile(sfx.pop)} volume={0.6} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

export const Short: React.FC<ShortProps> = (p) => {
  const total = totalFrames(p);
  let from = 0;
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: "'P', 'Noto Sans CJK KR', sans-serif"}}>
      <style>{fontFaces}</style>
      {p.scenes.map((s, i) => {
        const f = sceneFrames(s, p.fps);
        const el = (
          <Sequence key={i} from={from} durationInFrames={f}>
            <SceneView s={s} idx={i} frames={f} sfx={p.sfx} />
          </Sequence>
        );
        from += f;
        return el;
      })}
      <Band l1={p.band.l1} l2={p.band.l2} total={total} />
      {p.music ? <Audio src={staticFile(p.music)} volume={0.08} loop /> : null}
    </AbsoluteFill>
  );
};
