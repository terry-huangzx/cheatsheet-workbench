// The printed result: the real clean PDF page, rendered from wb.py export.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {C, OUT, SANS, clamp} from '../theme';
import {FilePill} from '../components/PromptKit';

export const EXPORT_LEN = 144;

export const Export: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 26], [0, 1], {...clamp, easing: OUT});
  const chip = interpolate(f, [30, 40], [0, 1], {...clamp, easing: OUT});
  const H = 780, W = Math.round((H * 1870) / 2420);
  return (
    <Backdrop>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', perspective: 1600}}>
        <div style={{position: 'relative', translate: `0px ${(1 - t) * 160 - 70}px`, rotate: `x ${(1 - t) * 24}deg`, scale: String(0.94 + 0.06 * t + interpolate(f, [26, EXPORT_LEN], [0, 0.04], clamp))}}>
          <Img src={staticFile('shots/clean-page.png')} style={{width: W, height: H, display: 'block', borderRadius: 6, boxShadow: '0 50px 100px rgba(15,23,42,.28), 0 0 0 1px rgba(15,23,42,.08)'}} />
          <div style={{position: 'absolute', right: -150, top: 60, opacity: chip, translate: `${(1 - chip) * -20}px 0px`,
            fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#fff', background: C.green, padding: '12px 24px', borderRadius: 999, boxShadow: '0 14px 30px rgba(22,163,74,.35)'}}>
            PDF · 1 页
          </div>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 1290, top: 250}}><FilePill file="prompts/06-export.md" note="PDF 正好 N 页" at={20} /></div>
      <Caption text="导出 PDF，*打印*就能带进考场" from={30} to={EXPORT_LEN - 6} />
    </Backdrop>
  );
};
