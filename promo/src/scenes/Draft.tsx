// The repo ships the instructions: CLAUDE.md, one prompt per stage, a writing guide.
// Claude follows them stage by stage to the first draft; each file lights up as its stage runs.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {PromptKit} from '../components/PromptKit';
import {Terminal} from '../components/Terminal';
import {EASE, clamp} from '../theme';

export const DRAFT_LEN = 252;
const SPLIT = 66; // the file tree moves left and the terminal comes in
const L = {s1: 120, s2: 136, wait: 150, s3: 170, s4: 192, red: 208};

export const Draft: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [SPLIT, SPLIT + 20], [0, 1], {...clamp, easing: EASE});
  return (
    <Backdrop>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 90}}>
        <div style={{position: 'absolute', left: 580 - 500 * k, top: 150 + 50 * k, scale: String(1 - 0.12 * k), transformOrigin: '0 0'}}>
          <PromptKit
            enterAt={4}
            lit={[
              {file: 'CLAUDE.md', at: SPLIT + 30},
              {file: '01-sources.md', at: L.s1},
              {file: '02-analysis.md', at: L.s2},
              {file: '03-draft.md', at: L.s3},
              {file: 'docs/note-writing-for-claude.md', at: L.s3 + 8},
              {file: '04-fit.md', at: L.s4},
            ]}
          />
        </div>
        {f >= SPLIT + 6 && (
          <div style={{position: 'absolute', left: 790, top: 250}}>
            <Terminal
              enterAt={SPLIT + 6}
              width={1070}
              prompt="按 CLAUDE.md 的流程帮我做期末 cheatsheet，资料在 materials/"
              typeFrom={SPLIT + 14}
              cps={1.6}
              lines={[
                {text: '⏺ 阶段 1 盘点：资料清单 + 考试规则', at: L.s1, dim: true},
                {text: '⏺ 阶段 2 考点分析：往年题拆解、打分、版面预算', at: L.s2, dim: true},
                {text: '  ⏸ 每个阶段停下，等你确认', at: L.wait, color: '#fbbf24'},
                {text: '⏺ 阶段 3 初稿：每条标出处，对照原文核实', at: L.s3, dim: true},
                {text: '⏺ 阶段 4 排版：生成工作台 workbench.html', at: L.s4, dim: true},
                {text: '  1.03 / 1 页 · 超 0.1 栏', at: L.red, color: '#f87171'},
              ]}
            />
          </div>
        )}
      </AbsoluteFill>
      <Caption text="仓库自带 *CLAUDE.md* 和每个阶段的提示词" from={6} to={SPLIT + 26} />
      <Caption text="Claude *按流程*一步步写好初稿" from={SPLIT + 32} to={DRAFT_LEN - 8} />
    </Backdrop>
  );
};
