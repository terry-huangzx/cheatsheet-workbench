// The video's cover / thumbnail: one still frame, 1920×1080. Render: npm run cover
// Left: the name and the promise (1.03 pages → exactly one). Right: the real workbench with marks on it.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Backdrop} from './components/Backdrop';
import {C, SANS} from './theme';
import {shot} from './shots';

// a part of a recorded screenshot (coordinates in CSS px of the 1920×1080 viewport)
const Crop: React.FC<{file: string; x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({file, x, y, w, h, children}) => (
  <div style={{width: w, height: h, overflow: 'hidden', position: 'relative'}}>
    <Img src={staticFile('shots/' + file)} style={{position: 'absolute', left: -x, top: -y, width: 1920, height: 1080}} />
    {children}
  </div>
);

const W = 860, BAR = 58, TOP = 56, BODY = 600; // window crop: the toolbar strip + the top-left of the sheet

// a dark cursor label, as in the video
const SCALE = 0.74; // of the whole layout, around the frame's centre

const Tag: React.FC<{children: React.ReactNode; style: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', background: 'rgba(15,23,42,.92)', color: '#fff', fontSize: 30, fontWeight: 700, padding: '10px 20px',
    borderRadius: 14, boxShadow: '0 12px 30px rgba(15,23,42,.3)', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Cover: React.FC = () => (
  <Backdrop>
    {/* everything sits in the middle ~70% of the frame, so the background leaves room to crop to other ratios */}
    <AbsoluteFill style={{fontFamily: SANS, scale: String(SCALE)}}>
      {/* the workbench window, tilted a little toward the text */}
      <div style={{position: 'absolute', left: 950, top: 190, perspective: 2400}}>
        <div style={{transform: 'rotateY(-11deg) rotateX(3deg)', transformOrigin: 'left center', borderRadius: 18, overflow: 'hidden', background: '#fff',
          boxShadow: '0 40px 90px rgba(15,23,42,.28), 0 0 0 1px rgba(15,23,42,.08)'}}>
          <div style={{height: 40, background: '#f4f5f7', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 18, borderBottom: '1px solid #e4e4e7'}}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
          </div>
          <Crop file={shot('fits').file} x={0} y={0} w={W} h={BAR} />
          <Crop file={shot('marked').file} x={0} y={TOP} w={W} h={BODY}>
            {/* paint over the "Bold" tooltip left in this screenshot */}
            <div style={{position: 'absolute', left: 744, top: 50 - TOP + 6, width: 76, height: 26, background: 'linear-gradient(#fbfbfb 0 12px, #fff 12px)'}} />
          </Crop>
        </div>
      </div>
      <Tag style={{left: 1190, top: 578, rotate: '-3deg'}}>划掉</Tag>
      <Tag style={{left: 1225, top: 455, rotate: '-2deg', background: '#6d28d9'}}>手打加字</Tag>
      <Tag style={{left: 1400, top: 700, rotate: '3deg'}}>高亮 · 字色 · 加粗</Tag>

      {/* the name and the promise */}
      <div style={{position: 'absolute', left: 110, top: 250, width: 800}}>
        <div style={{display: 'inline-block', fontSize: 30, fontWeight: 700, color: C.accent, background: '#e8efff', padding: '8px 22px', borderRadius: 999}}>
          免费开源 · 配合 Claude 使用
        </div>
        <div style={{fontSize: 128, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: C.ink, marginTop: 34}}>
          Cheatsheet<br /><span style={{color: C.accent}}>工作台</span>
        </div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.ink, marginTop: 46, display: 'flex', alignItems: 'baseline', gap: 24}}>
          <span style={{color: C.red, textDecoration: 'line-through', textDecorationThickness: 7}}>1.03 页</span>
          <span style={{color: C.sub, fontWeight: 600}}>→</span>
          <span style={{color: C.green}}>刚好 1 页 ✓</span>
        </div>
      </div>
    </AbsoluteFill>
  </Backdrop>
);
