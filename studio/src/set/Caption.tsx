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
        lineHeight: 1.3,
        letterSpacing: fontSize * 0.02,
        color: CREAM,
        WebkitTextStroke: `${Math.round(fontSize * 0.1)}px ${INK}`,
        paintOrder: 'stroke fill',
        textShadow: `0 ${Math.round(fontSize * 0.07)}px 0 ${INK}`,
      }}
    >
      <span
        style={{
          display: 'inline',
          padding: `${Math.round(fontSize * 0.08)}px ${Math.round(fontSize * 0.3)}px`,
          borderRadius: fontSize * 0.4,
          backgroundColor: 'rgba(30, 26, 43, 0.28)',
          boxDecorationBreak: 'clone',
          WebkitBoxDecorationBreak: 'clone',
        }}
      >
        {text}
      </span>
    </div>
  );
};
