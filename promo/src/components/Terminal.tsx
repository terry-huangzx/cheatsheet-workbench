// A plain terminal card: the user's prompt types out, then the result lines appear one by one.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, MONO, OUT, clamp} from '../theme';

export type Line = {text: string; at: number; color?: string; dim?: boolean};

export const Terminal: React.FC<{
  prompt: string; typeFrom: number; cps?: number; lines: Line[]; width?: number; enterAt?: number;
}> = ({prompt, typeFrom, cps = 2, lines, width = 1340, enterAt = 0}) => {
  const f = useCurrentFrame();
  const typed = prompt.slice(0, Math.max(0, Math.floor((f - typeFrom) * cps)));
  const typing = typed.length < prompt.length;
  const caret = typing || Math.floor(f / 15) % 2 === 0;
  const inT = interpolate(f, [enterAt, enterAt + 14], [0, 1], {...clamp, easing: OUT});
  return (
    <div
      style={{
        width, borderRadius: 18, background: C.term, color: '#e2e8f0', fontFamily: `${MONO}, "PingFang SC", monospace`, fontSize: 30, lineHeight: 1.55,
        boxShadow: '0 40px 90px rgba(15,23,42,.35), 0 0 0 1px rgba(255,255,255,.06)', overflow: 'hidden',
        opacity: inT, translate: `0px ${(1 - inT) * 40}px`,
      }}
    >
      <div style={{height: 46, background: '#111a2c', display: 'flex', alignItems: 'center', gap: 9, padding: '0 20px'}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />)}
        <div style={{marginLeft: 16, color: '#64748b', fontSize: 20}}>~/my-course</div>
      </div>
      <div style={{padding: '26px 36px 34px'}}>
        <div>
          <span style={{color: '#94a3b8'}}>{'> '}</span>
          <span style={{color: '#f8fafc'}}>{typed}</span>
          <span style={{opacity: caret ? 1 : 0, color: '#60a5fa'}}>▍</span>
        </div>
        {lines.map((l, i) => {
          const t = interpolate(f, [l.at, l.at + 8], [0, 1], {...clamp, easing: OUT});
          if (f < l.at) return null;
          return (
            <div key={i} style={{opacity: t, translate: `${(1 - t) * 12}px 0px`, color: l.color ?? (l.dim ? '#94a3b8' : '#e2e8f0'), whiteSpace: 'pre'}}>
              {l.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
