import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {Easing} from 'remotion';

const {fontFamily: INTER} = loadInter('normal', {weights: ['400', '500', '600', '700', '800', '900'], subsets: ['latin']});
// Latin from Inter, Chinese from the system (PingFang SC on macOS)
export const SANS = `${INTER}, "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`;
export const {fontFamily: MONO} = loadMono('normal', {weights: ['400', '600'], subsets: ['latin']});

export const FPS = 30;
export const BEAT = 18; // the music is 100 BPM: one beat = 18 frames
export const GRID = 36; // the first bar of the music starts at frame 36

export const C = {
  ink: '#0f172a',
  sub: '#475569',
  accent: '#2563eb', // the workbench's Export blue
  red: '#dc2626',
  green: '#16a34a',
  bgA: '#eef2f8',
  bgB: '#dde5f1',
  term: '#0b1220',
};

// one easing curve for every camera and UI move
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
