// Screenshots and cursor positions recorded by capture/capture.mjs from the real workbench.
import data from './shots.json';

export type Box = {x: number; y: number; w: number; h: number};
export type Shot = {name: string; file: string; cursor: {x: number; y: number}; meter: string; focus?: Box; button?: Box; click?: boolean};

export const VIEW = data.viewport; // 1920 x 1080 CSS px, captured at 2x
export const SHOTS = data.shots as Shot[];
export const CHANGE_LIST: string = data.list ?? '';

const byName = new Map(SHOTS.map((s) => [s.name, s]));
export const shot = (name: string): Shot => {
  const s = byName.get(name);
  if (!s) throw new Error('no shot named ' + name);
  return s;
};
