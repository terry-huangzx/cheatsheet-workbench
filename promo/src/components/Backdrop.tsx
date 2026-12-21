import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';

// mid-tone, low-contrast background behind the window
export const Backdrop: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: `radial-gradient(120% 90% at 30% 20%, ${C.bgA} 0%, ${C.bgB} 70%, #d3dcec 100%)`}}>
    {children}
  </AbsoluteFill>
);
