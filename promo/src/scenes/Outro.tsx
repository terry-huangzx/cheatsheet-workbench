// One call to action, held long enough to read, then fade out.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {C, MONO, OUT, SANS, clamp} from '../theme';

export const OUTRO_LEN = 180;

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = (at: number) => interpolate(f, [at, at + 12], [0, 1], {...clamp, easing: OUT});
  const fade = interpolate(f, [OUTRO_LEN - 24, OUTRO_LEN], [1, 0], clamp);
  return (
    <Backdrop>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: SANS, opacity: fade, textAlign: 'center'}}>
        <div style={{fontSize: 112, fontWeight: 800, letterSpacing: -3, color: C.ink, opacity: a(4), translate: `0px ${(1 - a(4)) * 30}px`}}>
          Cheatsheet <span style={{color: C.accent}}>工作台</span>
        </div>
        <div style={{fontSize: 46, fontWeight: 500, color: C.sub, marginTop: 18, opacity: a(16)}}>
          免费开源 · 配合 Claude 使用
        </div>
        <div style={{marginTop: 54, fontFamily: MONO, fontSize: 38, color: C.ink, background: '#fff', padding: '18px 34px', borderRadius: 16,
          boxShadow: '0 18px 50px rgba(15,23,42,.14), 0 0 0 1px rgba(15,23,42,.06)', opacity: a(30), translate: `0px ${(1 - a(30)) * 20}px`}}>
          github.com/terry-huangzx/cheatsheet-workbench
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
