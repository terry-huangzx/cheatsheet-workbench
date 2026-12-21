// 0–6 s. A pain-point question whose ending rolls like a slot machine and lands on the worst one,
// then the product name hits on the drum drop (frame 108, the start of bar 2).
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, OUT, SANS, clamp} from '../theme';
import {shot} from '../shots';

export const HOOK_LEN = 180;
const DROP = 108;

// a word that punches in from 1.6x with a little overshoot
const Punch: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 7], [0, 1], {...clamp, easing: OUT});
  const sc = f < at ? 1.6 : interpolate(f, [at, at + 5, at + 9], [1.6, 0.96, 1], clamp);
  return <span style={{display: 'inline-block', opacity: t, scale: String(sc), ...style}}>{children}</span>;
};

// the slot: lines roll up; each one lands on a beat
const SLOT = [
  {text: '不知道怎么写？', land: 36, color: C.ink},
  {text: '不知道删什么？', land: 54, color: C.ink},
  {text: '塞不进一页？', land: 72, color: C.red},
];
const LINE_H = 150;

const Slot: React.FC = () => {
  const f = useCurrentFrame();
  // position in "lines": rolls 0 → 1 → 2 with a fast ease into each landing
  let pos = -1;
  for (const s of SLOT) pos += interpolate(f, [s.land - 8, s.land], [0, 1], {...clamp, easing: OUT});
  const last = SLOT[SLOT.length - 1].land;
  const shake = f >= last && f < last + 12 ? Math.sin((f - last) * 2.4) * (12 - (f - last)) * 1.4 : 0;
  const blur = SLOT.some((s) => f > s.land - 8 && f < s.land - 1) ? 3 : 0;
  return (
    <div style={{height: LINE_H, overflow: 'hidden', position: 'relative', translate: `${shake}px 0px`}}>
      <div style={{translate: `0px ${-pos * LINE_H}px`, filter: `blur(${blur}px)`}}>
        {SLOT.map((s) => (
          <div key={s.text} style={{height: LINE_H, lineHeight: `${LINE_H}px`, color: s.color}}>{s.text}</div>
        ))}
      </div>
    </div>
  );
};

// a hand-drawn underline under the last line
const Scribble: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: OUT});
  return (
    <svg width={760} height={60} viewBox="0 0 760 60" style={{position: 'absolute', left: '50%', marginLeft: -380, top: 0}}>
      <path d="M20 34 C 160 14, 330 46, 470 26 S 690 18, 740 34" fill="none" stroke={C.red} strokeWidth={11} strokeLinecap="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

const Stamp: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const sc = interpolate(f, [at, at + 4, at + 8], [2.2, 0.92, 1], clamp);
  return (
    <div style={{position: 'absolute', right: 230, top: 190, rotate: '8deg', scale: String(sc), opacity: interpolate(f, [at, at + 3], [0, 1], clamp),
      fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.red, border: `6px solid ${C.red}`, borderRadius: 14, padding: '6px 22px', background: 'rgba(255,255,255,.85)'}}>
      1.03 / 1 页
    </div>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const pain = f < DROP;
  const bgScale = interpolate(f, [0, DROP], [1.08, 1.22]);
  const flash = f < DROP ? 0 : interpolate(f, [DROP, DROP + 10], [0.85, 0], clamp);
  const brandIn = interpolate(f, [DROP, DROP + 10], [0, 1], {...clamp, easing: OUT});
  return (
    <AbsoluteFill style={{background: C.bgA, fontFamily: SANS, overflow: 'hidden'}}>
      <Img src={staticFile('shots/' + shot('overview-zoomed-out').file)}
        style={{position: 'absolute', width: 1920, height: 1080, filter: 'blur(6px)', opacity: pain ? 0.35 : 0.5, scale: String(pain ? bgScale : 1.04)}} />
      <AbsoluteFill style={{background: 'radial-gradient(62% 58% at 50% 50%, rgba(238,242,248,.95) 35%, rgba(238,242,248,.6) 100%)'}} />

      {pain ? (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', fontWeight: 900, letterSpacing: 2}}>
          <div style={{fontSize: 96, color: C.ink}}>
            <Punch at={0}>还在担心</Punch>{' '}
            <Punch at={18} style={{color: C.accent, transformOrigin: 'left center'}}>cheatsheet</Punch>
          </div>
          <div style={{fontSize: 128, position: 'relative', marginTop: 4, width: 1200}}>
            {f >= SLOT[0].land - 8 && <Slot />}
            <div style={{position: 'absolute', left: 0, right: 0, top: LINE_H - 22}}><Scribble at={SLOT[2].land + 2} /></div>
          </div>
          <Stamp at={SLOT[2].land + 8} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <div style={{fontSize: 150, fontWeight: 900, letterSpacing: 2, color: C.ink, scale: String(interpolate(f, [DROP, DROP + 6, DROP + 10], [1.5, 0.97, 1], clamp)), opacity: brandIn}}>
            Cheatsheet <span style={{color: C.accent}}>工作台</span>
          </div>
          <div style={{display: 'flex', gap: 26, marginTop: 34, fontSize: 50, fontWeight: 700, color: C.sub}}>
            {['Claude 写初稿', '你来划重点', '刚好塞进一页'].map((w, i) => (
              <Punch key={w} at={DROP + 18 + i * 18} style={{background: '#fff', padding: '10px 26px', borderRadius: 999, boxShadow: '0 10px 30px rgba(15,23,42,.12)', color: i === 2 ? C.green : C.ink}}>{w}</Punch>
            ))}
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
