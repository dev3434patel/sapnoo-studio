// A spoken line shown as a title (Baloo 2 ExtraBold, brand wordmark styling:
// cream letters, ink outline, ink drop). Each word pops in when it is said.
// Titles only: the show bible keeps toddler content free of other text.
import React from 'react';
import {CREAM, GLOW, INK} from '../lib/palette';
import {EASE, tween} from '../lib/anim';
import {TITLE_FONT} from '../lib/fonts';

export type TimedWord = {text: string; at: number};

export const TitleLine: React.FC<{
  words: TimedWord[];
  frame: number;
  fps: number;
  /** y of the text's vertical centre in px */
  centerY: number;
  fontSize: number;
  /** colour for the last word (the payoff) */
  accent?: string;
}> = ({words, frame, fps, centerY, fontSize, accent = GLOW}) => {
  const stroke = Math.round(fontSize * 0.12);
  const drop = Math.round(fontSize * 0.075);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: centerY - fontSize * 0.7,
        height: fontSize * 1.4,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: fontSize * 0.26,
        fontFamily: TITLE_FONT,
        fontWeight: 800,
        fontSize,
        lineHeight: 1,
        letterSpacing: fontSize * 0.005,
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const f0 = Math.round(w.at * fps);
        const last = i === words.length - 1;
        const s = tween(frame, [f0, f0 + 9], [0.35, 1], EASE.pop);
        const o = tween(frame, [f0, f0 + 4], [0, 1], EASE.calm);
        const dy = tween(frame, [f0, f0 + 9], [fontSize * 0.35, 0], EASE.pop);
        const face: React.CSSProperties = {
          color: last ? accent : CREAM,
          WebkitTextStroke: `${stroke}px ${INK}`,
          paintOrder: 'stroke fill',
        };
        return (
          <span
            key={`${w.text}-${i}`}
            style={{
              position: 'relative',
              display: 'inline-block',
              opacity: o,
              scale: String(s * (last ? 1.12 : 1)),
              translate: `0px ${dy.toFixed(1)}px`,
              transformOrigin: '50% 70%',
              // the payoff word is drawn 12% larger; keep the word gap even
              marginLeft: last ? fontSize * 0.1 : 0,
            }}
          >
            <span
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                top: drop,
                color: INK,
                WebkitTextStroke: `${stroke}px ${INK}`,
                paintOrder: 'stroke fill',
              }}
            >
              {w.text}
            </span>
            <span style={{position: 'relative', ...face}}>{w.text}</span>
          </span>
        );
      })}
    </div>
  );
};
