// The finished product: a real two-page exam cheatsheet made with the workbench (Letter, front and back).
// Both pages fly in, the camera pushes into one corner so the detail is readable, then pulls back.
// The pages are public/final/page-1.jpg and page-2.jpg (pdftoppm -r 400 of your own PDF; not in the repo).
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {C, EASE, OUT, SANS, clamp} from '../theme';

export const SHOWCASE_LEN = 216;

const IMG = {w: 3400, h: 4400};
const H = 820, W = Math.round((H * IMG.w) / IMG.h), GAP = 50;
const X0 = Math.round((1920 - (2 * W + GAP)) / 2), Y0 = 64;
// where to push in: a box on page 1, in image pixels (the AR(p)/MA(q) card and two past-exam problems)
const ZOOM_BOX = {x: 850, y: 0, w: 1700, h: 1140};
const ZOOM = 3.4, ZOOM_AT = 96, ZOOM_OUT = 178;

const Page: React.FC<{i: number; enter: number}> = ({i, enter}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [enter, enter + 24], [0, 1], {...clamp, easing: OUT});
  return (
    <div style={{position: 'absolute', left: X0 + (i - 1) * (W + GAP), top: Y0, width: W, height: H,
      translate: `0px ${(1 - t) * 700}px`, rotate: `${(1 - t) * (i === 1 ? -9 : 7)}deg`, opacity: Math.min(1, t * 3)}}>
      <Img src={staticFile(`final/page-${i}.jpg`)} style={{width: W, height: H, display: 'block', borderRadius: 4,
        boxShadow: '0 40px 90px rgba(15,23,42,.25), 0 0 0 1px rgba(15,23,42,.08)'}} />
    </div>
  );
};

export const Showcase: React.FC = () => {
  const f = useCurrentFrame();
  // camera: 0 = both pages, 1 = pushed in on ZOOM_BOX
  const k = f < ZOOM_OUT
    ? interpolate(f, [ZOOM_AT, ZOOM_AT + 24], [0, 1], {...clamp, easing: EASE})
    : interpolate(f, [ZOOM_OUT, ZOOM_OUT + 24], [1, 0], {...clamp, easing: EASE});
  const s = H / IMG.h;
  const px = X0 + (ZOOM_BOX.x + ZOOM_BOX.w / 2) * s, py = Y0 + (ZOOM_BOX.y + ZOOM_BOX.h / 2) * s;
  const z = 1 + (ZOOM - 1) * k;
  const tx = (960 - px * ZOOM) * k, ty = (470 - py * ZOOM) * k;
  const chip = interpolate(f, [30, 40], [0, 1], {...clamp, easing: OUT}) * (1 - k);
  return (
    <Backdrop>
      <AbsoluteFill style={{transformOrigin: '0 0', translate: `${tx}px ${ty}px`, scale: String(z)}}>
        <Page i={1} enter={0} />
        <Page i={2} enter={7} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: X0 + 2 * W + GAP - 150, top: Y0 + 30, opacity: chip, translate: `${(1 - chip) * -20}px 0px`,
        fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#fff', background: C.green, padding: '12px 24px', borderRadius: 999,
        boxShadow: '0 14px 30px rgba(22,163,74,.35)'}}>
        Letter · 正反 2 页
      </div>
      <Caption text="*成品*范例展示" from={8} to={ZOOM_AT - 4} />
      <Caption text="公式、例子、往年题，*两页*全装下" from={ZOOM_AT + 2} to={SHOWCASE_LEN - 6} />
    </Backdrop>
  );
};
