// Sapnoo palette. Exact values from brand/build.py and sapnoo-show-bible.
export const INK = '#1E1A2B';

// Sapnoo
export const BODY = '#8FA6C9';
export const BODY_D = '#7A90B6';
export const BODY_L = '#AFC1DD';
export const EAR = '#F4A6B8';
export const SCARF = '#D94B3A';
export const SCARF_D = '#B23628';
export const TONGUE = '#E87C8E';
export const NOSTRIL = '#5B6B8F';
export const WHITE = '#FFFFFF';

// World
export const CREAM = '#FFF6E5';
export const STAR = '#FFE9A8';
export const GLOW = '#FFD15C';
export const MANGO = '#FFB347';
export const NIGHT = '#1D2147';
export const DUSK_TOP = '#7C6BC4';
export const DUSK_BOTTOM = '#FFB38A';
export const DAY_TOP = '#BFE3F7';
export const DAY_BOTTOM = '#FFF6E5';

// Sky Train
export const MARI = '#F2B33D';
export const TEAL = '#1FA39A';
export const RED = '#E4513A';
export const GREEN = '#2F8F5B';

export type SkyKind = 'day' | 'dusk' | 'night';

export type SkyPalette = {
  top: string;
  bottom: string;
  /** small drifting puffs */
  puff: string;
  /** cloud floor, back to front */
  banks: [string, string, string];
  /** soft rim along each bank's top (the shadow of the nearer bank) */
  rim: string;
  rail: string;
  stars: boolean;
};

export const SKIES: Record<SkyKind, SkyPalette> = {
  day: {
    top: DAY_TOP,
    bottom: DAY_BOTTOM,
    puff: WHITE,
    banks: ['#D3E9F7', '#EAF5FC', WHITE],
    rim: '#BDD8EC',
    rail: '#7FB2D6',
    stars: false,
  },
  // Same direction the brand banner uses: lilac above, peach at the horizon.
  dusk: {
    top: DUSK_TOP,
    bottom: DUSK_BOTTOM,
    puff: '#FFD9C4',
    banks: ['#A79BE3', '#E9B3C2', CREAM],
    rim: '#8E80D0',
    rail: STAR,
    stars: false,
  },
  // Cloud colours from the channel banner.
  night: {
    top: NIGHT,
    bottom: '#2A2D66',
    puff: '#B9AEE8',
    banks: ['#6F5FB8', '#A79BE3', CREAM],
    rim: '#56499E',
    rail: STAR,
    stars: true,
  },
};
