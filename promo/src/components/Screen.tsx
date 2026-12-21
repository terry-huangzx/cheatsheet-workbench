// The workbench window: plays back recorded screenshots, moves a virtual camera over them,
// and draws the cursor and click ripples in screen space (so they don't balloon when zoomed).
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {EASE, OUT, SANS, clamp} from '../theme';
import {Box, VIEW, shot} from '../shots';

const TB = 44; // fake title bar height, in window px
const WW = VIEW.w, WH = VIEW.h + TB;
export const S0 = 0.8; // scale of the whole window when the camera is pulled back

export type Ev = {
  shot: string; at: number; travel?: number; linear?: boolean; dbl?: boolean; sound?: boolean; cursor?: {x: number; y: number};
  tag?: string; // a floating label next to the cursor saying what was pressed
  tagFor?: number; // how long it stays (frames)
  icon?: boolean; // show the real button, cropped from the screenshot, inside the label
};
const posOf = (e: Ev) => e.cursor ?? shot(e.shot).cursor;
export type Cam = {at: number; region: Box | 'full'; dur?: number; zoomMax?: number};
type CamV = {s: number; cx: number; cy: number; oy: number}; // oy: where on screen the focus sits
const FOCUS_Y = 462; // above centre, leaving the bottom for captions

const camFor = (k: Cam): CamV => {
  if (k.region === 'full') return {s: S0, cx: WW / 2, cy: WH / 2, oy: 540};
  const r = k.region, pad = 1.16;
  let s = Math.min(1920 / (r.w * pad), (2 * FOCUS_Y) / (r.h * pad));
  s = Math.min(Math.max(s, S0), k.zoomMax ?? 3.2);
  let cx = r.x + r.w / 2, cy = TB + r.y + r.h / 2;
  // once the window is bigger than the frame, never show past its edges
  const hw = 960 / s, top = FOCUS_Y / s, bottom = (1080 - FOCUS_Y) / s;
  if (WW > 2 * hw) cx = Math.min(Math.max(cx, hw), WW - hw);
  if (WH > top + bottom) cy = Math.min(Math.max(cy, top), WH - bottom);
  return {s, cx, cy, oy: FOCUS_Y};
};
const mix = (a: CamV, b: CamV, t: number): CamV => ({
  s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * t),
  cx: a.cx + (b.cx - a.cx) * t,
  cy: a.cy + (b.cy - a.cy) * t,
  oy: a.oy + (b.oy - a.oy) * t,
});
const camAt = (keys: Cam[], f: number): CamV => {
  let cur = camFor(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.at) break;
    const from = camAt(keys.slice(0, i), k.at);
    const t = interpolate(f, [k.at, k.at + (k.dur ?? 22)], [0, 1], {...clamp, easing: EASE});
    cur = mix(from, camFor(k), t);
  }
  return cur;
};

const cursorAt = (evs: Ev[], f: number) => {
  let p = posOf(evs[0]);
  for (let i = 1; i < evs.length; i++) {
    const e = evs[i], gap = e.at - evs[i - 1].at;
    const travel = Math.max(1, Math.min(gap, e.travel ?? 16));
    if (f < e.at - travel) break;
    const q = posOf(e);
    const t = interpolate(f, [e.at - travel, e.at], [0, 1], {...clamp, easing: e.linear ? undefined : EASE});
    p = {x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t};
  }
  return p;
};

const Pointer: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 20 30" style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.35))'}}>
    <path d="M1.5 1.5 L1.5 23 L7 18 L10.6 27 L14.2 25.5 L10.7 16.8 L18 16.8 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

export const Screen: React.FC<{
  events: Ev[];
  camera: Cam[];
  cursorFrom?: number; // frame the cursor fades in (default: hidden never)
  cursorUntil?: number;
  children?: React.ReactNode; // extra layers drawn above the window, in screen space
}> = ({events, camera, cursorFrom = 0, cursorUntil = 1e9, children}) => {
  const f = useCurrentFrame();
  const cur = [...events].reverse().find((e) => e.at <= f) ?? events[0];
  const cam = camAt(camera, f);
  const toScreen = (p: {x: number; y: number}) => ({x: (p.x - cam.cx) * cam.s + 960, y: (p.y + TB - cam.cy) * cam.s + cam.oy});
  const cp = toScreen(cursorAt(events, f));
  const cursorOpacity = interpolate(f, [cursorFrom, cursorFrom + 8, cursorUntil, cursorUntil + 8], [0, 1, 1, 0], clamp);
  const clicks = events.filter((e) => shot(e.shot).click);
  const pressed = clicks.some((e) => f >= e.at - 2 && f < e.at + 3);
  const size = 24 * Math.min(1.45, Math.max(1, cam.s / S0));

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute', left: 0, top: 0, width: WW, height: WH,
          transformOrigin: '0 0',
          transform: `translate(${960 - cam.cx * cam.s}px, ${cam.oy - cam.cy * cam.s}px) scale(${cam.s})`,
          borderRadius: 14, overflow: 'hidden', background: '#fff',
          boxShadow: '0 40px 90px rgba(15,23,42,.22), 0 0 0 1px rgba(15,23,42,.08)',
        }}
      >
        <div style={{height: TB, background: '#f4f5f7', borderBottom: '1px solid #e3e5ea', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
          ))}
          <div style={{margin: '0 auto', padding: '5px 90px', borderRadius: 8, background: '#e9ebef', color: '#5b6474', fontSize: 15, fontFamily: SANS}}>
            workbench.html
          </div>
          <div style={{width: 57}} />
        </div>
        <Img src={staticFile('shots/' + shot(cur.shot).file)} style={{width: VIEW.w, height: VIEW.h, display: 'block'}} />
      </div>

      {clicks.map((e) =>
        (e.dbl ? [e.at - 6, e.at] : [e.at]).map((t) => {
          const p = toScreen(posOf(e)), k = f - t;
          if (k < 0 || k > 12) return null;
          const r = interpolate(k, [0, 12], [6, 34], {easing: EASE});
          return (
            <div key={e.shot + t} style={{position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, borderRadius: r,
              border: '3px solid rgba(37,99,235,.7)', background: 'rgba(37,99,235,.15)', opacity: interpolate(k, [0, 12], [0.9, 0])}} />
          );
        }),
      )}
      {clicks.filter((e) => e.sound !== false).map((e) => (
        <Sequence key={'s' + e.shot} from={e.at - 1} durationInFrames={10} layout="none">
          <Audio src={staticFile('sfx/mouse-click.wav')} volume={0.22} />
        </Sequence>
      ))}

      {events.filter((e) => e.tag).map((e) => {
        const k = f - (e.at - 3), dur = e.tagFor ?? 30;
        if (k < 0 || k > dur + 8) return null;
        const t = interpolate(k, [0, 7], [0, 1], {...clamp, easing: OUT});
        const out = interpolate(k, [dur, dur + 7], [0, 1], clamp);
        const p = toScreen(cursorAt(events, Math.max(f, e.at)));
        const btn = e.icon ? shot(e.shot).button : undefined;
        const x = Math.min(Math.max(p.x + 30, 40), 1500), y = Math.min(Math.max(p.y + 34, 40), 900);
        return (
          <div key={'tag' + e.shot + e.at} style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14,
            padding: btn ? '8px 22px 8px 8px' : '12px 22px', borderRadius: 16, background: 'rgba(15,23,42,.92)', color: '#fff',
            fontFamily: SANS, fontWeight: 700, fontSize: 32, boxShadow: '0 14px 34px rgba(15,23,42,.35)',
            opacity: t * (1 - out), scale: String(0.7 + 0.3 * t), transformOrigin: '0 0'}}>
            {btn && <ButtonCrop file={shot(e.shot).file} box={btn} />}
            <span>{e.tag}</span>
          </div>
        );
      })}

      <div style={{position: 'absolute', left: cp.x - size * 0.08, top: cp.y - size * 0.06, opacity: cursorOpacity, scale: pressed ? '0.86' : '1', transformOrigin: '0 0'}}>
        <Pointer size={size} />
      </div>
      {children}
    </AbsoluteFill>
  );
};

// the real toolbar button, cut out of the screenshot, so the label shows exactly what was clicked
const ButtonCrop: React.FC<{file: string; box: Box}> = ({file, box}) => {
  const k = 52 / box.h, pad = 3;
  return (
    <div style={{width: (box.w + 2 * pad) * k, height: (box.h + 2 * pad) * k, borderRadius: 10, overflow: 'hidden', background: '#fff', position: 'relative'}}>
      <Img src={staticFile('shots/' + file)} style={{position: 'absolute', width: VIEW.w * k, height: VIEW.h * k, left: -(box.x - pad) * k, top: -(box.y - pad) * k, maxWidth: 'none'}} />
    </div>
  );
};

// handy builders: a run of events spaced `gap` frames apart
export const run = (start: number, names: string[], gap: number, opts: Partial<Ev> = {}): Ev[] =>
  names.map((n, i) => ({shot: n, at: start + i * gap, ...opts}));
export const region = (x: number, y: number, w: number, h: number): Box => ({x, y, w, h});
