// Lower caption pill. Wrap words in *stars* to colour them.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, OUT, SANS, clamp} from '../theme';

const parts = (text: string, color: string) =>
  text.split(/(\*[^*]+\*)/).map((p, i) =>
    p.startsWith('*') ? <span key={i} style={{color}}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>,
  );

export const Caption: React.FC<{
  text: string; from: number; to: number;
  big?: boolean; tone?: 'ink' | 'green' | 'red'; position?: 'bottom' | 'top';
}> = ({text, from, to, big, tone = 'ink', position = 'bottom'}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > to + 10) return null;
  const inT = interpolate(f, [from, from + 10], [0, 1], {...clamp, easing: OUT});
  const outT = interpolate(f, [to, to + 8], [0, 1], clamp);
  const accent = tone === 'green' ? C.green : tone === 'red' ? C.red : C.accent;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, [position]: big ? 90 : 70, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: SANS, fontWeight: big ? 900 : 700, fontSize: big ? 92 : 48, letterSpacing: big ? 1 : 0.5,
          color: C.ink, background: 'rgba(255,255,255,.94)', padding: big ? '22px 54px' : '18px 36px', borderRadius: 999,
          boxShadow: '0 18px 50px rgba(15,23,42,.18), 0 0 0 1px rgba(15,23,42,.06)',
          opacity: inT * (1 - outT), translate: `0px ${(1 - inT) * 24 + outT * 10}px`,
        }}
      >
        {parts(text, accent)}
      </div>
    </div>
  );
};
