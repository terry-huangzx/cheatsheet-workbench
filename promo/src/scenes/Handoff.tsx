// "Copy list" → Claude applies the marks to the source and rebuilds; no mark lands in the wrong place.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {Screen, region} from '../components/Screen';
import {Terminal} from '../components/Terminal';
import {CHANGE_LIST} from '../shots';
import {OUT, clamp} from '../theme';

export const HANDOFF_LEN = 180;

const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
// the real list the workbench copied, trimmed to fit the card
const listLines = CHANGE_LIST.split('\n').filter(Boolean);
const shown = [listLines[0], ...listLines.slice(1, 4).map((l) => '  ' + short(l, 64)), `  …… 还有 ${listLines.length - 4} 处`];

export const Handoff: React.FC = () => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [40, 56], [0, 1], {...clamp, easing: OUT});
  return (
    <Backdrop>
      <Screen
        events={[{shot: 'fits', at: 0}, {shot: 'copy-list', at: 32, travel: 22, tag: '点「复制清单」', icon: true, tagFor: 16}]}
        camera={[{at: 0, region: 'full'}, {at: 2, region: region(1240, 0, 680, 300), dur: 22}]}
        cursorFrom={4}
        cursorUntil={44}
      />
      <AbsoluteFill style={{background: `rgba(221,229,241,${0.82 * dim})`, backdropFilter: `blur(${6 * dim}px)`}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 110}}>
        {f >= 44 && (
          <Terminal
            enterAt={44}
            width={1420}
            prompt="按工作台的修改清单改好源文件，再重建"
            typeFrom={50}
            cps={1.4}
            lines={[
              ...shown.map((t, i) => ({text: t, at: 70 + i * 5, dim: true})),
              {text: '⏺ 已改源文件、重建、重新量页数', at: 112},
              {text: '  对不上的标记：0 · PDF：1 页', at: 124, color: '#4ade80'},
            ]}
          />
        )}
      </AbsoluteFill>
      <Caption text="复制清单，*Claude* 照着改好、重建" from={8} to={HANDOFF_LEN - 8} />
    </Backdrop>
  );
};
