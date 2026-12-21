// Claude writes the first draft from the course materials, then builds the workbench.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop} from '../components/Backdrop';
import {Caption} from '../components/Caption';
import {Terminal} from '../components/Terminal';

export const DRAFT_LEN = 144;

export const Draft: React.FC = () => (
  <Backdrop>
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 90}}>
      <Terminal
        prompt="用我的讲义和往年题，做一页 cheatsheet"
        typeFrom={6}
        cps={1.2}
        lines={[
          {text: '⏺ 按往年题的考频，给每个考点打分', at: 40, dim: true},
          {text: '⏺ 写好初稿：19 个专题，19 道例题', at: 56, dim: true},
          {text: '⏺ 生成工作台 workbench.html', at: 72, dim: true},
          {text: '  1.03 / 1 页 · 超 0.1 栏', at: 90, color: '#f87171'},
        ]}
      />
    </AbsoluteFill>
    <Caption text="第一步：*Claude* 写好初稿" from={4} to={DRAFT_LEN - 8} />
  </Backdrop>
);
