// The Sky Train, from build.py engine() and carriage(), plus a dotted sky rail.
// Pieces are drawn in "brand units" (the banner's sizes) and scaled by S; ink
// outlines stay `strokePx` on screen. Local origin of every piece is its rear
// (left) edge at rail level, so wheels sit on y = 0.
import React, {useId} from 'react';
import {BODY_L, GREEN, INK, MARI, RED, STAR, TEAL} from '../lib/palette';
import {safeId} from '../rig/types';
import {sparklePath} from './Sparkle';

export const ENGINE_W = 200;
export const COUPLER = 22;

export type CarSpec = {kind: 'carriage'; w: number; h: number; body: string; trim: string} | {kind: 'story'} | {kind: 'engine'};

/** Banner order, rear → front: green/marigold, marigold/red, red/marigold, engine. */
export const BANNER_CARS: CarSpec[] = [
  {kind: 'carriage', w: 170, h: 104, body: GREEN, trim: MARI},
  {kind: 'carriage', w: 170, h: 104, body: MARI, trim: RED},
  {kind: 'carriage', w: 170, h: 104, body: RED, trim: MARI},
  {kind: 'engine'},
];

/** The story carriage: taller than the others, with a big Dutch door. */
export const STORY = {w: 214, h: 158, dw: 118, body: MARI, trim: RED, door: TEAL};

export const carWidth = (c: CarSpec) => (c.kind === 'engine' ? ENGINE_W : c.kind === 'story' ? STORY.w : c.w);

/** Left x (brand units) of every car when the engine's rear sits at 0. */
export const layoutTrain = (cars: CarSpec[]) => {
  const xs: number[] = new Array(cars.length).fill(0);
  let x = 0;
  for (let i = cars.length - 1; i >= 0; i--) {
    if (i < cars.length - 1) x -= COUPLER + carWidth(cars[i]);
    xs[i] = x;
  }
  return xs;
};

/** Chimney top in brand units, relative to the engine's rear at rail level. */
export const CHIMNEY_TOP = {x: 165, y: -182};

// --- art ---------------------------------------------------------------------

export const EngineArt: React.FC<{sw: number}> = ({sw}) => {
  const x = 0;
  const y = -146;
  return (
    <g>
      <path
        d={`M${x + 40} ${y + 22} L${x + 40} ${y - 10} Q${x + 40} ${y - 26} ${x + 56} ${y - 26} L${x + 92} ${y - 26} Q${x + 108} ${y - 26} ${x + 108} ${y - 10} L${x + 108} ${y + 22} Z`}
        fill={RED}
        stroke={INK}
        strokeWidth={sw}
      />
      <rect x={x + 52} y={y - 14} width={44} height={34} rx={10} fill={STAR} stroke={INK} strokeWidth={sw * 0.8} />
      <rect x={x} y={y + 18} width={200} height={100} rx={30} fill={TEAL} stroke={INK} strokeWidth={sw} />
      <rect x={x + 150} y={y - 22} width={30} height={46} rx={8} fill={MARI} stroke={INK} strokeWidth={sw} />
      <rect x={x + 142} y={y - 34} width={46} height={18} rx={9} fill={MARI} stroke={INK} strokeWidth={sw} />
      <circle cx={x + 204} cy={y + 64} r={20} fill={STAR} stroke={INK} strokeWidth={sw} />
      <rect x={x + 10} y={y + 82} width={180} height={10} rx={5} fill={MARI} />
      {[44, 102, 160].map((wx) => (
        <g key={wx}>
          <circle cx={x + wx} cy={y + 126} r={20} fill={INK} />
          <circle cx={x + wx} cy={y + 126} r={7} fill={BODY_L} />
        </g>
      ))}
    </g>
  );
};

const Window: React.FC<{x: number; y: number; w?: number; sw: number}> = ({x, y, w = 40, sw}) => (
  <rect x={x} y={y} width={w} height={44} rx={12} fill={STAR} stroke={INK} strokeWidth={sw * 0.8} />
);

const Wheels: React.FC<{w: number; h: number; y: number}> = ({w, h, y}) => (
  <>
    {[w * 0.22, w * 0.78].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={y + h + 8} r={19} fill={INK} />
        <circle cx={wx} cy={y + h + 8} r={7} fill={BODY_L} />
      </g>
    ))}
  </>
);

export const CarriageArt: React.FC<{w: number; h: number; body: string; trim: string; sw: number}> = ({w, h, body, trim, sw}) => {
  const y = -(h + 27);
  const nwin = Math.max(1, Math.floor(w / 62));
  const gap = (w - nwin * 40) / (nwin + 1);
  return (
    <g>
      <rect x={0} y={y} width={w} height={h} rx={h * 0.22} fill={body} stroke={INK} strokeWidth={sw} />
      <rect x={-6} y={y - 14} width={w + 12} height={22} rx={11} fill={trim} stroke={INK} strokeWidth={sw} />
      {Array.from({length: nwin}, (_, i) => (
        <Window key={i} x={gap + i * (40 + gap)} y={y + 22} sw={sw} />
      ))}
      <rect x={8} y={y + h - 26} width={w - 16} height={10} rx={5} fill={trim} opacity={0.9} />
      <Wheels w={w} h={h} y={y} />
    </g>
  );
};

const Coupler: React.FC<{sw: number}> = ({sw}) => (
  <rect x={-COUPLER - 2} y={-50} width={COUPLER + 4} height={9} rx={4} fill={INK} stroke={INK} strokeWidth={sw * 0.5} />
);

// --- story carriage (the "door" carriage) -------------------------------------

/** Door geometry of the story carriage in brand units (origin: rear, rail). */
export const storyDoor = () => {
  const {w, h, dw} = STORY;
  const top = -(h + 27);
  const x0 = (w - dw) / 2;
  const doorTop = top + 12;
  const floor = top + h - 12;
  const ledge = floor - 30;
  return {x0, x1: x0 + dw, dw, top: doorTop, floor, ledge, r: 18, bodyTop: top};
};

const roundedTopRect = (x0: number, y0: number, x1: number, y1: number, r: number) =>
  `M${x0} ${y1} L${x0} ${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} L${x1 - r} ${y0} Q${x1} ${y0} ${x1} ${y0 + r} L${x1} ${y1} Z`;

/** Door rectangles in screen pixels, for clipping things drawn in screen space. */
export const storyDoorScreen = (x: number, rail: number, S: number) => {
  const d = storyDoor();
  const X = (u: number) => x + u * S;
  const Y = (u: number) => rail + u * S;
  return {
    x0: X(d.x0),
    x1: X(d.x1),
    top: Y(d.top),
    floor: Y(d.floor),
    ledge: Y(d.ledge),
    r: d.r * S,
    centerX: X((d.x0 + d.x1) / 2),
  };
};

/**
 * The story carriage. `inside` is drawn in screen space behind the doors and
 * clipped to the doorway; `front` is drawn in front of the closed half-door
 * (e.g. paws on the sill), clipped to the doorway down to just under the sill.
 */
export const StoryCarriage: React.FC<{
  x: number;
  rail: number;
  S: number;
  strokePx: number;
  /** 0 closed … 1 upper door fully slid open */
  doorOpen: number;
  inside?: React.ReactNode;
  front?: React.ReactNode;
}> = ({x, rail, S, strokePx, doorOpen, inside, front}) => {
  const uid = safeId(useId());
  const sw = strokePx / S;
  const {w, h, body, trim, door} = STORY;
  const top = -(h + 27);
  const d = storyDoor();
  const g = `translate(${x.toFixed(2)} ${rail.toFixed(2)}) scale(${S})`;
  const scr = storyDoorScreen(x, rail, S);
  const openingClip = `door-open-${uid}`;
  const frontClip = `door-front-${uid}`;
  const interior = `door-int-${uid}`;
  const opening = roundedTopRect(d.x0, d.top, d.x1, d.floor, d.r);
  const openingScreen = roundedTopRect(scr.x0, scr.top, scr.x1, scr.floor, scr.r);
  const frontScreen = roundedTopRect(scr.x0 - 6, scr.top, scr.x1 + 6, scr.ledge + 9 * S, scr.r);

  return (
    <g>
      <defs>
        <clipPath id={openingClip}>
          <path d={openingScreen} />
        </clipPath>
        <clipPath id={frontClip}>
          <path d={frontScreen} />
        </clipPath>
        <linearGradient id={interior} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF3D6" />
          <stop offset="0.75" stopColor="#FCE3B0" />
          <stop offset="1" stopColor="#F2C77E" />
        </linearGradient>
      </defs>

      {/* carriage shell, door frame and interior */}
      <g transform={g}>
        <Coupler sw={sw} />
        <rect x={0} y={top} width={w} height={h} rx={h * 0.22} fill={body} stroke={INK} strokeWidth={sw} />
        <rect x={-6} y={top - 14} width={w + 12} height={22} rx={11} fill={trim} stroke={INK} strokeWidth={sw} />
        <Window x={(d.x0 - 30) / 2} y={top + 26} w={30} sw={sw} />
        <Window x={w - d.x0 + (d.x0 - 30) / 2} y={top + 26} w={30} sw={sw} />
        <rect x={8} y={top + h - 26} width={d.x0 - 16} height={10} rx={5} fill={trim} opacity={0.9} />
        <rect x={d.x1 + 8} y={top + h - 26} width={w - d.x1 - 16} height={10} rx={5} fill={trim} opacity={0.9} />
        <path d={roundedTopRect(d.x0 - 7, d.top - 7, d.x1 + 7, d.floor + 3, d.r + 7)} fill={trim} stroke={INK} strokeWidth={sw} />
        <path d={opening} fill={`url(#${interior})`} />
        <circle cx={(d.x0 + d.x1) / 2} cy={d.top + 46} r={42} fill="#FFFFFF" opacity={0.35} />
        <Wheels w={w} h={h} y={top} />
      </g>

      {/* whatever is inside the doorway (Sapnoo) */}
      <g clipPath={`url(#${openingClip})`}>{inside}</g>

      {/* upper door panel slides left into the wall */}
      <g clipPath={`url(#${openingClip})`}>
        <g transform={`${g} translate(${(-d.dw * doorOpen).toFixed(2)} 0)`}>
          <rect x={d.x0} y={d.top} width={d.dw} height={d.ledge - d.top + 2} fill={door} stroke={INK} strokeWidth={sw} />
          <rect x={d.x0 + (d.dw - 46) / 2} y={d.top + 16} width={46} height={40} rx={12} fill={STAR} stroke={INK} strokeWidth={sw * 0.8} />
          <rect x={d.x0 + d.dw - 13} y={d.top + 60} width={6} height={18} rx={3} fill={MARI} stroke={INK} strokeWidth={sw * 0.5} />
        </g>
      </g>

      {/* lower half-door and sill, always closed */}
      <g transform={g}>
        <rect x={d.x0} y={d.ledge} width={d.dw} height={d.floor - d.ledge} fill={door} stroke={INK} strokeWidth={sw} />
        <path d={sparklePath((d.x0 + d.x1) / 2, (d.ledge + d.floor) / 2 + 3, 10)} fill={STAR} stroke={INK} strokeWidth={sw * 0.6} />
        <rect x={d.x0 - 6} y={d.ledge - 5} width={d.dw + 12} height={11} rx={5.5} fill={MARI} stroke={INK} strokeWidth={sw} />
      </g>

      <g clipPath={`url(#${frontClip})`}>{front}</g>

      {/* clean ink line round the opening, over everything */}
      <g transform={g}>
        <path d={opening} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// --- whole train ---------------------------------------------------------------

/**
 * A plain Sky Train (no door) for background use. `x` is the screen x of the
 * engine's rear edge; `bob(i)` gives a small vertical offset per car in px.
 */
export const SkyTrain: React.FC<{
  x: number;
  rail: number;
  S: number;
  strokePx?: number;
  cars?: CarSpec[];
  bob?: (i: number) => number;
}> = ({x, rail, S, strokePx = 4, cars = BANNER_CARS, bob = () => 0}) => {
  const sw = strokePx / S;
  const xs = layoutTrain(cars);
  return (
    <g>
      {cars.map((c, i) => (
        <g key={i} transform={`translate(${(x + xs[i] * S).toFixed(2)} ${(rail + bob(i)).toFixed(2)}) scale(${S})`}>
          {i > 0 ? <Coupler sw={sw} /> : null}
          {c.kind === 'engine' ? (
            <EngineArt sw={sw} />
          ) : c.kind === 'carriage' ? (
            <CarriageArt w={c.w} h={c.h} body={c.body} trim={c.trim} sw={sw} />
          ) : null}
        </g>
      ))}
    </g>
  );
};

/** A plain car or engine on its own (screen x = its rear edge). */
export const TrainPiece: React.FC<{car: CarSpec; x: number; rail: number; S: number; strokePx?: number; coupler?: boolean}> = ({
  car,
  x,
  rail,
  S,
  strokePx = 4,
  coupler = true,
}) => {
  const sw = strokePx / S;
  return (
    <g transform={`translate(${x.toFixed(2)} ${rail.toFixed(2)}) scale(${S})`}>
      {coupler ? <Coupler sw={sw} /> : null}
      {car.kind === 'engine' ? <EngineArt sw={sw} /> : car.kind === 'carriage' ? <CarriageArt w={car.w} h={car.h} body={car.body} trim={car.trim} sw={sw} /> : null}
    </g>
  );
};

/** Dotted sky rail (build.py banner): round dots that scroll with the world. */
export const SkyRail: React.FC<{
  y: number;
  width: number;
  color: string;
  scroll: number;
  dot?: number;
  gap?: number;
  opacity?: number;
}> = ({y, width, color, scroll, dot = 9, gap = 34, opacity = 0.9}) => (
  <line
    x1={-40}
    x2={width + 40}
    y1={y}
    y2={y}
    stroke={color}
    strokeWidth={dot}
    strokeLinecap="round"
    strokeDasharray={`0.1 ${gap}`}
    strokeDashoffset={scroll}
    opacity={opacity}
  />
);
