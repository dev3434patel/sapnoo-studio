// Burned-in caption for Shorts: the current line in Baloo 2, cream with an ink outline,
// wrapped to a safe width, popping in gently when the line starts.
import React from 'react';
import {CREAM, INK} from '../lib/palette';
import {EASE, tween} from '../lib/anim';
import {TITLE_FONT} from '../lib/fonts';

export const Caption: React.FC<{text: string; frame: number; centerY: number; maxWidth: number; fontSize?: number}> = ({
  text,
  frame,
  centerY,
  maxWidth,
  fontSize = 68,
}) => {
  const s = tween(frame, [0, 8], [0.85, 1], EASE.pop);
  const o = tween(frame, [0, 4], [0, 1], EASE.calm);
  return (
    <div
      style={{
        position: 'absolute',
        left: (1080 - maxWidth) / 2 - 40,
        width: maxWidth,
        top: centerY,
        transform: `translateY(-50%) scale(${s})`,
        opacity: o,
        textAlign: 'center',
        fontFamily: TITLE_FONT,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.12,
        letterSpacing: fontSize * 0.02,
        color: CREAM,
        WebkitTextStroke: `${Math.round(fontSize * 0.1)}px ${INK}`,
        paintOrder: 'stroke fill',
        textShadow: `0 ${Math.round(fontSize * 0.07)}px 0 ${INK}`,
      }}
    >
      {text}
    </div>
  );
};
