// "Copy list" → Claude applies the marks to the source and rebuilds; no mark lands in the wrong place.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {Screen, region} from '../components/Screen';
import {Terminal} from '../components/Terminal';
import {FilePill} from '../components/PromptKit';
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
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 110, flexDirection: 'column', gap: 26}}>
        {f >= 44 && <FilePill file="prompts/05-apply-marks.md" note="标记一处都不能错位" at={48} />}
        {f >= 44 && (
          <Terminal
            enterAt={44}
            width={1420}
            prompt="我在工作台里又改了一些，下面是「复制清单」的内容"
            typeFrom={50}
            cps={1.4}
            lines={[
              ...shown.map((t, i) => ({text: t, at: 70 + i * 5, dim: true})),
              {text: '⏺ 先重读最新标记 → 改源文件 → 重建、量页数', at: 112},
              {text: '  对不上的标记：0 · PDF：1 页', at: 124, color: '#4ade80'},
            ]}
          />
        )}
      </AbsoluteFill>
      <Caption text="复制清单贴给 Claude，*提示词*已经写好" from={8} to={HANDOFF_LEN - 8} />
    </Backdrop>
  );
};
