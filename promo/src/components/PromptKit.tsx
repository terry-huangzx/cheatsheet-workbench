// The repo's own instructions for Claude, shown as a file tree. Rows light up when their stage runs.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, MONO, OUT, SANS, clamp} from '../theme';

// real files in the repo (see prompts/ and docs/)
export const KIT = [
  {file: 'CLAUDE.md', note: '流程 + 规则', depth: 0},
  {file: 'prompts/', note: '', depth: 0},
  {file: '00-kickoff.md', note: '开场', depth: 1},
  {file: '01-sources.md', note: '① 盘点', depth: 1},
  {file: '02-analysis.md', note: '② 考点分析', depth: 1},
  {file: '03-draft.md', note: '③ 初稿', depth: 1},
  {file: '04-fit.md', note: '④ 排到 N 页', depth: 1},
  {file: '05-apply-marks.md', note: '⑤⑥ 按标记改', depth: 1},
  {file: '06-export.md', note: '⑦ 导出', depth: 1},
  {file: 'docs/note-writing-for-claude.md', note: '写法指南', depth: 0},
] as const;
export type KitFile = (typeof KIT)[number]['file'];

export const PromptKit: React.FC<{
  enterAt?: number; stagger?: number; lit?: {file: KitFile; at: number}[]; width?: number;
}> = ({enterAt = 0, stagger = 3, lit = [], width = 760}) => {
  const f = useCurrentFrame();
  return (
    <div style={{width, background: '#fff', borderRadius: 20, padding: '22px 26px', fontFamily: SANS,
      boxShadow: '0 30px 70px rgba(15,23,42,.18), 0 0 0 1px rgba(15,23,42,.06)'}}>
      <div style={{fontFamily: MONO, fontSize: 22, color: C.sub, marginBottom: 10}}>cheatsheet-workbench/</div>
      {KIT.map((r, i) => {
        const t = interpolate(f, [enterAt + i * stagger, enterAt + i * stagger + 8], [0, 1], {...clamp, easing: OUT});
        // the most recent row to light up stays lit; earlier ones keep a faint tick
        const past = lit.filter((l) => l.file === r.file && f >= l.at);
        const active = lit.filter((l) => f >= l.at).sort((a, b) => b.at - a.at)[0]?.file === r.file;
        const on = active ? interpolate(f, [past[past.length - 1].at, past[past.length - 1].at + 6], [0, 1], clamp) : 0;
        return (
          <div key={r.file} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '7px 12px', borderRadius: 10,
            marginLeft: r.depth * 30, opacity: t, translate: `${(1 - t) * 16}px 0px`,
            background: `rgba(37,99,235,${0.12 * on})`, boxShadow: on ? `inset 4px 0 0 ${C.accent}` : 'none'}}>
            <span style={{fontSize: 24, width: 26}}>{r.file.endsWith('/') ? '📁' : '📄'}</span>
            <span style={{fontFamily: MONO, fontSize: 25, fontWeight: 600, color: on ? C.accent : C.ink}}>{r.file}</span>
            <span style={{marginLeft: 'auto', fontSize: 24, fontWeight: 600, color: past.length ? C.green : C.sub}}>
              {past.length && !active ? '✓ ' : ''}{r.note}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// a single file pill, for the later scenes
export const FilePill: React.FC<{file: string; note?: string; at: number}> = ({file, note, at}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 10], [0, 1], {...clamp, easing: OUT});
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: '#fff', borderRadius: 999, padding: '10px 24px',
      fontFamily: SANS, fontSize: 28, fontWeight: 600, color: C.ink, boxShadow: '0 14px 34px rgba(15,23,42,.16), 0 0 0 1px rgba(15,23,42,.06)',
      opacity: t, translate: `0px ${(1 - t) * -14}px`}}>
      <span>📄</span>
      <span style={{fontFamily: MONO, color: C.accent}}>{file}</span>
      {note && <span style={{color: C.sub}}>{note}</span>}
    </div>
  );
};
