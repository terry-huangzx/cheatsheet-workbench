// One continuous take of the real workbench: over the page → strike → grow → mark → it fits.
// Every action gets a label next to the cursor (with the real button cut out of the screenshot).
import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {Cam, Ev, Screen, region, run} from '../components/Screen';
import {shot} from '../shots';

const drag = (tag: string, n: number) => Array.from({length: n}, (_, i) => `${tag}-drag${i + 1}`);

// frame numbers inside this scene (30 fps). The scene starts on a beat, so multiples of 18 are beats.
const T = {
  strike1: 118, strike2: 214, strike3: 268, grow: 318, g2: 424, g3: 470,
  ins: 530, hl: 638, col: 708, fits: 798, ding: 846, end: 972,
};

const events: Ev[] = [
  {shot: 'start', at: 0},
  // strike 1: hover, drag across the sentence, then the Strike button
  {shot: 'strike1-hover', at: T.strike1, travel: 22, tag: '按住拖选', tagFor: 30},
  ...run(T.strike1 + 6, drag('strike1', 5), 4, {linear: true, travel: 4}),
  {shot: 'strike1-selected', at: T.strike1 + 28, travel: 4, linear: true},
  {shot: 'strike1-done-aim', at: T.strike1 + 50, travel: 18},
  {shot: 'strike1-done', at: T.strike1 + 60, tag: '点「划掉」', icon: true},
  // strike 2, a little quicker
  {shot: 'strike2-hover', at: T.strike2, travel: 18, tag: '拖选', tagFor: 20},
  ...run(T.strike2 + 4, drag('strike2', 5), 3, {linear: true, travel: 3}),
  {shot: 'strike2-selected', at: T.strike2 + 20, travel: 3, linear: true},
  {shot: 'strike2-done-aim', at: T.strike2 + 36, travel: 14},
  {shot: 'strike2-done', at: T.strike2 + 42, tag: '划掉', icon: true, tagFor: 20},
  // strike 3, quicker still
  {shot: 'strike3-hover', at: T.strike3, travel: 14},
  ...run(T.strike3 + 3, drag('strike3', 5), 2, {linear: true, travel: 2}),
  {shot: 'strike3-selected', at: T.strike3 + 14, travel: 2, linear: true},
  {shot: 'strike3-done-aim', at: T.strike3 + 28, travel: 12},
  {shot: 'strike3-done', at: T.strike3 + 33, tag: '划掉', icon: true, tagFor: 16},
  // double-click inside a worked problem, grow the selection twice, strike the whole card
  {shot: 'grow-hover', at: T.grow + 6, travel: 20},
  {shot: 'grow-1', at: T.grow + 22, dbl: true, tag: '双击', tagFor: 22},
  {shot: 'grow-2-aim', at: T.grow + 44, travel: 18},
  {shot: 'grow-2', at: T.grow + 52, tag: '点「扩大选区」', icon: true, tagFor: 14},
  {shot: 'grow-3-aim', at: T.grow + 64, travel: 6},
  {shot: 'grow-3', at: T.grow + 70, tag: '再点「扩大选区」', icon: true, tagFor: 18},
  {shot: 'grow-strike-aim', at: T.grow + 86, travel: 12},
  {shot: 'grow-strike', at: T.grow + 94, tag: '整道题「划掉」', icon: true, tagFor: 20},
  // two more problems, sped up
  ...run(T.g2, ['g2-grow-hover', 'g2-grow-1', 'g2-grow-2-aim', 'g2-grow-2', 'g2-grow-3-aim', 'g2-grow-3', 'g2-grow-strike-aim', 'g2-grow-strike'], 5, {travel: 5, sound: false}),
  ...run(T.g3, ['g3-grow-hover', 'g3-grow-1', 'g3-grow-2-aim', 'g3-grow-2', 'g3-grow-3-aim', 'g3-grow-3', 'g3-grow-strike-aim', 'g3-grow-strike'], 5, {travel: 5, sound: false}),
  // type a note in: click the spot, "Add text", type, Enter
  {shot: 'ins-hover', at: T.ins, travel: 20, tag: '点一下要加的位置', tagFor: 24},
  {shot: 'ins-click', at: T.ins + 8},
  {shot: 'ins-open-aim', at: T.ins + 30, travel: 16},
  {shot: 'ins-open', at: T.ins + 36, tag: '点「加字」', icon: true, tagFor: 20},
  ...run(T.ins + 46, ['ins-type1', 'ins-type2', 'ins-type3', 'ins-type4', 'ins-type5', 'ins-type6'], 4),
  {shot: 'ins-done', at: T.ins + 74, tag: '按 Enter', tagFor: 20},
  // highlight a sentence
  {shot: 'hl-hover', at: T.hl, travel: 20, tag: '拖选', tagFor: 20},
  ...run(T.hl + 5, drag('hl', 5), 3, {linear: true, travel: 3}),
  {shot: 'hl-selected', at: T.hl + 22, travel: 3, linear: true},
  {shot: 'hl-done-aim', at: T.hl + 40, travel: 16},
  {shot: 'hl-done', at: T.hl + 48, tag: '点「高亮」', icon: true},
  // colour + bold a phrase
  {shot: 'col-hover', at: T.col, travel: 20},
  ...run(T.col + 4, drag('col', 2), 3, {linear: true, travel: 3}),
  {shot: 'col-selected', at: T.col + 12, travel: 3, linear: true},
  {shot: 'col-done-aim', at: T.col + 30, travel: 16},
  {shot: 'col-done', at: T.col + 38, tag: '点「字色」', icon: true, tagFor: 14},
  {shot: 'bold-done-aim', at: T.col + 52, travel: 10},
  {shot: 'bold-done', at: T.col + 60, tag: '点「加粗」', icon: true, tagFor: 20},
  {shot: 'marked', at: T.col + 72},
  // preview the cuts: struck text disappears, the meter turns green
  {shot: 'preview-cuts-aim', at: T.fits + 28, travel: 18},
  {shot: 'preview-cuts', at: T.fits + 38, cursor: shot('preview-cuts-aim').cursor, tag: '点「预览删后」', icon: true, tagFor: 24},
  {shot: 'fits', at: T.fits + 60, travel: 14},
];

const camera: Cam[] = [
  {at: 0, region: region(0, 0, 560, 120)}, // the red meter
  {at: 44, region: region(990, 96, 480, 230), dur: 26}, // the spill onto page 2
  {at: T.strike1 - 22, region: region(0, 0, 600, 330)},
  {at: T.strike2 - 18, region: region(180, 0, 560, 570), dur: 20},
  {at: T.strike3 - 16, region: region(330, 0, 600, 420), dur: 18},
  // stay on the problem cards; the toolbar clicks are named by the labels instead
  {at: T.grow - 10, region: region(690, 690, 420, 170)},
  {at: T.g2 - 6, region: region(690, 690, 420, 290), dur: 16},
  {at: T.ins - 20, region: region(0, 0, 600, 390)}, // the sentence, the toolbar button and the text box
  {at: T.ins + 74, region: region(20, 150, 440, 110), dur: 12}, // the typed note, up close
  {at: T.hl - 12, region: region(0, 0, 820, 320), dur: 18},
  {at: T.col - 20, region: region(250, 0, 620, 730)},
  {at: T.fits, region: region(0, 0, 960, 330)},
  {at: T.fits + 42, region: region(0, 0, 400, 80), dur: 20, zoomMax: 3.4}, // the green meter, up close
  {at: T.ding + 58, region: 'full', dur: 30},
];

export const EDIT_LEN = T.end;

export const Edit: React.FC = () => (
  <Backdrop>
    <Screen events={events} camera={camera} cursorFrom={T.strike1 - 24} cursorUntil={T.fits + 44}>
      <Caption text="初稿*超了一页*，页数计直接变红" from={6} to={96} tone="red" />
      <Caption text="拖选一句，点*划掉*" from={T.strike1 - 6} to={T.grow - 14} />
      <Caption text="*双击* + 扩大选区：整道题一起选中" from={T.grow} to={T.g2 + 30} />
      <Caption text="同样，再删两道 ⏩" from={T.g2 + 34} to={T.ins - 24} />
      <Caption text="缺什么？*手打*加上一句" from={T.ins - 6} to={T.hl - 10} />
      <Caption text="字色、高亮、加粗：*重点*一眼看到" from={T.hl - 6} to={T.fits - 4} />
      <Caption text="打开*预览删后*……" from={T.fits + 4} to={T.ding - 6} />
      <Caption text="刚好*一页*！" from={T.ding} to={T.end - 6} big tone="green" />
    </Screen>
    <Sequence from={T.ding} durationInFrames={60} layout="none">
      <Audio src={staticFile('sfx/ding.wav')} volume={0.25} />
    </Sequence>
  </Backdrop>
);
