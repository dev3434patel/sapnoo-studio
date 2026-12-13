// Sapnoo, full-body layered SVG rig.
//
// The head is the channel mascot (brand/build.py `sapnoo_bust()`,
// brand/final/Sapnoo-mascot.svg) path for path, in the same 1000-unit box:
// head ellipse (500,472) rx270 ry248, ears, tuft, eyes, brows, cheeks, smile,
// tapered trunk and the red scarf with its knot and tails. At scale ≈0.29 with
// the default 4 px outline the rig is the mascot 1:1 (14-unit strokes).
//
// Body: round, head:body 1:1.4 measured as head height (496 u) to the run from
// the bottom of the head to the soles (720 → 1415 = 695 u). Short legs, stubby
// arms. Never a uniform, cap, badge or signal lamp (show bible).
//
// Layers, back to front: ground shadow · legs · body · arms · ears · scarf
// tails · head · tuft · scarf band and knot · cheeks · smile · trunk · eyes ·
// brows. `part` lets a scene draw the arms in a separate pass (e.g. paws
// resting on a half-door that sits between the body and the arms).

import React, {useId} from 'react';
import {
  BODY,
  BODY_D,
  BODY_L,
  CREAM,
  EAR,
  INK,
  NOSTRIL,
  SCARF,
  SCARF_D,
  STAR,
  TONGUE,
  WHITE,
} from '../lib/palette';
import {
  type Mat,
  type Pt,
  type RigPlacement,
  apply,
  f1,

  matrixAttr,
  mul,
  placementMatrix,
  rotateAbout,
  safeId,
  scaleAbout,
  translate,
} from './types';

export type SapnooPose = {
  /** 0 open … 1 closed */
  blink?: number;
  /** 0 … 1: trunk wiggle plus a small cheek lift (trunk covers the mouth) */
  talk?: number;
  /** −1 drooped … 0 rest … 1 lifted out */
  earFlap?: number;
  /** 0 rest curl … 1 trumpet pose (raised, flared tip) */
  trunkUp?: number;
  /** −1 squash … 0 … 1 stretch (anchored at the feet) */
  bounce?: number;
  /** −1 look left … 1 look right (features slide, ears counter-slide) */
  lookX?: number;
  /** head tilt in degrees around the neck */
  headTilt?: number;
  /** arm swing in degrees; positive lifts the arm outward */
  armL?: number;
  armR?: number;
  /** −1 … 1 scarf tails sway (secondary motion) */
  scarfSway?: number;
  /** 0 … 1 open smile; defaults to follow trunkUp */
  mouthOpen?: number;
};

export type SapnooProps = RigPlacement &
  SapnooPose & {
    /** which layers to draw */
    part?: 'all' | 'noArms' | 'arms';
    shadow?: boolean;
  };

/** Ground point between the feet, in rig units. */
export const SAPNOO_ANCHOR: Pt = {x: 500, y: 1415};
/** Rig extents in rig units (ears, tuft, feet), for framing. */
export const SAPNOO_BOX = {x0: 30, y0: 150, x1: 970, y1: 1420};

// --- geometry ---------------------------------------------------------------

type V = [number, number];

const bez = (P: V[], t: number): V => {
  const u = 1 - t;
  return [
    u ** 3 * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t ** 3 * P[3][0],
    u ** 3 * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t ** 3 * P[3][1],
  ];
};
const bezd = (P: V[], t: number): V => {
  const u = 1 - t;
  return [
    3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]),
    3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]),
  ];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Mascot trunk curve and the raised trumpet curve.
const TRUNK_REST: V[] = [
  [500, 468],
  [492, 612],
  [556, 706],
  [636, 618],
];
// Trumpet: the trunk uncurls, passes under the right eye and sweeps up over
// the right ear so its silhouette reads against the ear and the sky.
const TRUNK_UP: V[] = [
  [500, 468],
  [492, 644],
  [772, 668],
  [810, 322],
];

const trunkCurve = (trunkUp: number, talk: number): V[] => {
  const u = Math.max(0, Math.min(1.15, trunkUp));
  const P = TRUNK_REST.map((p, i) => [lerp(p[0], TRUNK_UP[i][0], u), lerp(p[1], TRUNK_UP[i][1], u)] as V);
  // talking: the tip lifts and curls a little more, the middle swells forward
  P[2] = [P[2][0] + talk * 12, P[2][1] + talk * 2];
  P[3] = [P[3][0] + talk * 8, P[3][1] - talk * 26];
  return P;
};

type TrunkGeo = {fill: string; side: string; wrinkles: string[]; tip: V; tipAngle: number; flare: number};

const trunkGeometry = (trunkUp: number, talk: number): TrunkGeo => {
  const P = trunkCurve(trunkUp, talk);
  const flare = Math.max(0, Math.min(1, trunkUp));
  const n = 60;
  const L: V[] = [];
  const R: V[] = [];
  const width = (t: number) => 72 - 28 * t + flare * 16 * smoothstep(0.72, 1, t);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const c = bez(P, t);
    const [dx, dy] = bezd(P, t);
    const ln = Math.hypot(dx, dy);
    const nx = -dy / ln;
    const ny = dx / ln;
    const w = width(t);
    L.push([c[0] + nx * w, c[1] + ny * w]);
    R.push([c[0] - nx * w, c[1] - ny * w]);
  }
  const wt = width(1);
  const pts = (arr: V[]) => arr.map(([a, b]) => `${f1(a)} ${f1(b)}`).join(' L');
  const end = R[R.length - 1];
  // Tip cap. At rest it is the mascot's arc, which curls back into the trunk;
  // raising the trunk blends it into a forward-bulging, flared trumpet bell.
  let arc = `A${f1(wt)} ${f1(wt)} 0 0 1 ${f1(end[0])} ${f1(end[1])}`;
  if (flare > 0) {
    const [tdx0, tdy0] = bezd(P, 1);
    const tl = Math.hypot(tdx0, tdy0);
    const ux = tdx0 / tl;
    const uy = tdy0 / tl;
    const b = (-1 + 2 * smoothstep(0, 0.6, flare)) * wt * (4 / 3);
    const start = L[L.length - 1];
    arc = `C${f1(start[0] + ux * b)} ${f1(start[1] + uy * b)} ${f1(end[0] + ux * b)} ${f1(end[1] + uy * b)} ${f1(end[0])} ${f1(end[1])}`;
  }
  const fill = `M${pts(L)} ${arc} L${pts([...R].reverse())} Z`;
  const side = `M${pts(L.slice(8))} ${arc} L${pts(R.slice(8).reverse())}`;
  const wrinkles = [0.34, 0.46, 0.58].map((t) => {
    const c = bez(P, t);
    const [dx, dy] = bezd(P, t);
    const ln = Math.hypot(dx, dy);
    const nx = -dy / ln;
    const ny = dx / ln;
    const w = width(t);
    const a: V = [c[0] + nx * w * 0.72, c[1] + ny * w * 0.72];
    const b: V = [c[0] - nx * w * 0.05, c[1] - ny * w * 0.05];
    const m: V = [c[0] + nx * w * 0.33 + (dx / ln) * 7, c[1] + ny * w * 0.33 + (dy / ln) * 7];
    return `M${f1(a[0])} ${f1(a[1])} Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}`;
  });
  const tip = bez(P, 1);
  const [tdx, tdy] = bezd(P, 1);
  return {fill, side, wrinkles, tip, tipAngle: (Math.atan2(tdy, tdx) * 180) / Math.PI, flare};
};

// --- transforms shared by drawing and by scene helpers -----------------------

type Resolved = Required<SapnooPose>;

const resolvePose = (p: SapnooPose): Resolved => ({
  blink: p.blink ?? 0,
  talk: p.talk ?? 0,
  earFlap: p.earFlap ?? 0,
  trunkUp: p.trunkUp ?? 0,
  bounce: p.bounce ?? 0,
  lookX: p.lookX ?? 0,
  headTilt: p.headTilt ?? 0,
  armL: p.armL ?? 14,
  armR: p.armR ?? 14,
  scarfSway: p.scarfSway ?? 0,
  mouthOpen: p.mouthOpen ?? Math.max(0, Math.min(1, p.trunkUp ?? 0)) * 0.8,
});

const squashMatrix = (bounce: number): Mat =>
  scaleAbout(1 - 0.04 * bounce, 1 + 0.05 * bounce, SAPNOO_ANCHOR.x, SAPNOO_ANCHOR.y);

const headMatrix = (pose: Resolved): Mat =>
  mul(translate(0, -pose.bounce * 12), rotateAbout(pose.headTilt, 500, 720));

/** Trunk tip in screen pixels, e.g. to spawn a sparkle burst when trumpeting. */
export const sapnooTrunkTip = (placement: RigPlacement, pose: SapnooPose): Pt => {
  const r = resolvePose(pose);
  const geo = trunkGeometry(r.trunkUp, r.talk);
  const m = mul(
    placementMatrix(placement, SAPNOO_ANCHOR),
    mul(squashMatrix(r.bounce), mul(headMatrix(r), translate(r.lookX * 16, 0))),
  );
  return apply(m, {x: geo.tip[0], y: geo.tip[1]});
};

/** Any rig-space point → screen pixels for this placement (ignores pose). */
export const sapnooToScreen = (placement: RigPlacement, p: Pt): Pt =>
  apply(placementMatrix(placement, SAPNOO_ANCHOR), p);

// --- drawing -----------------------------------------------------------------

const Arm: React.FC<{side: -1 | 1; angle: number; sw: number}> = ({side, angle, sw}) => {
  const px = 500 + side * 238;
  const py = 842;
  // side −1 is the viewer's left; positive angle swings the paw outward
  const rot = side === -1 ? angle : -angle;
  return (
    <g transform={`rotate(${f1(rot)} ${px} ${py})`}>
      <rect x={px - 58} y={py - 46} width={116} height={258} rx={58} fill={BODY} stroke={INK} strokeWidth={sw} />
      <path
        d={`M${px - 44} ${py + 150} Q${px} ${py + 172} ${px + 44} ${py + 150}`}
        fill="none"
        stroke={BODY_D}
        strokeWidth={sw * 1.4}
        strokeLinecap="round"
        opacity={0.8}
      />
      {[-24, 24].map((dx) => (
        <ellipse key={dx} cx={px + dx} cy={py + 196} rx={14} ry={11} fill={CREAM} stroke={INK} strokeWidth={sw * 0.45} />
      ))}
    </g>
  );
};

export const Sapnoo: React.FC<SapnooProps> = (props) => {
  const uid = safeId(useId());
  const {part = 'all', shadow = true, strokePx = 4} = props;
  const pose = resolvePose(props);
  const {blink, talk, earFlap, bounce, lookX, scarfSway, mouthOpen} = pose;
  const sw = strokePx / props.scale;

  const place = placementMatrix(props, SAPNOO_ANCHOR);
  const squash = squashMatrix(bounce);
  const head = headMatrix(pose);
  const trunk = trunkGeometry(pose.trunkUp, talk);

  const fx = lookX * 20; // eyes and brows
  const tx = lookX * 16; // trunk and smile
  const cx = lookX * 12; // cheeks
  const ex = -lookX * 10; // ears counter-slide

  const eyeScale = Math.max(0.08, 1 - blink * 0.92) * (1 - talk * 0.05);
  const closed = blink > 0.85;
  const cheekLift = talk * 10 + pose.trunkUp * 6;

  const arms = (
    <g>
      <Arm side={-1} angle={pose.armL} sw={sw} />
      <Arm side={1} angle={pose.armR} sw={sw} />
    </g>
  );

  if (part === 'arms') {
    return <g transform={matrixAttr(mul(place, squash))}>{arms}</g>;
  }

  const bodyClip = `sapnoo-body-${uid}`;
  const headClip = `sapnoo-head-${uid}`;

  return (
    <g transform={matrixAttr(place)}>
      {shadow ? (
        <ellipse
          cx={500}
          cy={1414}
          rx={250 * (1 - 0.08 * bounce)}
          ry={24}
          fill={INK}
          opacity={0.13}
        />
      ) : null}
      <g transform={matrixAttr(squash)}>
        {/* legs */}
        {[400, 600].map((lx) => (
          <g key={lx}>
            <rect x={lx - 72} y={1180} width={144} height={235} rx={56} fill={BODY} stroke={INK} strokeWidth={sw} />
            {[-38, 0, 38].map((dx) => (
              <ellipse key={dx} cx={lx + dx} cy={1396} rx={15} ry={11} fill={CREAM} stroke={INK} strokeWidth={sw * 0.45} />
            ))}
          </g>
        ))}

        {/* body */}
        <clipPath id={bodyClip}>
          <ellipse cx={500} cy={1010} rx={290} ry={300} />
        </clipPath>
        <ellipse cx={500} cy={1010} rx={290} ry={300} fill={BODY} />
        <g clipPath={`url(#${bodyClip})`}>
          <ellipse cx={500} cy={1092} rx={168} ry={160} fill={BODY_L} opacity={0.5} />
          <ellipse cx={500} cy={1318} rx={380} ry={128} fill={BODY_D} />
          <ellipse cx={318} cy={930} rx={70} ry={110} fill={BODY_L} opacity={0.55} transform="rotate(18 318 930)" />
        </g>
        <ellipse cx={500} cy={1010} rx={290} ry={300} fill="none" stroke={INK} strokeWidth={sw} />

        {part === 'all' ? arms : null}

        {/* head group */}
        <g transform={matrixAttr(head)}>
          {/* ears (behind the head) */}
          {([-1, 1] as const).map((sx) => {
            const ecx = 500 + sx * 278;
            const flap = -sx * earFlap * 16;
            return (
              <g key={sx} transform={`translate(${f1(ex)} 0) rotate(${f1(flap)} ${500 + sx * 196} 380)`}>
                <g transform={`rotate(${sx * 12} ${ecx} 470)`}>
                  <ellipse cx={ecx} cy={470} rx={188} ry={212} fill={BODY} stroke={INK} strokeWidth={sw} />
                  <ellipse cx={ecx + sx * 22} cy={482} rx={122} ry={150} fill={EAR} />
                </g>
              </g>
            );
          })}

          {/* scarf tails (behind the head bottom) */}
          <g transform={`rotate(${f1(scarfSway * 9)} 372 758)`}>
            <path
              d="M394 770 C360 820 348 866 360 914 L300 902 C292 850 310 806 350 768 Z"
              fill={SCARF}
              stroke={INK}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path
              d="M360 766 C300 790 256 826 236 876 L188 846 C214 792 270 760 336 748 Z"
              fill={SCARF_D}
              stroke={INK}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
          </g>

          {/* head with shading */}
          <clipPath id={headClip}>
            <ellipse cx={500} cy={472} rx={270} ry={248} />
          </clipPath>
          <ellipse cx={500} cy={472} rx={270} ry={248} fill={BODY} />
          <g clipPath={`url(#${headClip})`}>
            <ellipse cx={500} cy={700} rx={330} ry={150} fill={BODY_D} />
            <ellipse cx={410 - lookX * 10} cy={330} rx={130} ry={70} fill={BODY_L} opacity={0.7} />
          </g>
          <ellipse cx={500} cy={472} rx={270} ry={248} fill="none" stroke={INK} strokeWidth={sw} />

          {/* tuft */}
          <path
            d="M486 230 C470 196 452 186 432 188 M500 226 C500 190 508 170 522 160 M514 232 C532 204 552 196 572 200"
            fill="none"
            stroke={INK}
            strokeWidth={sw * 0.75}
            strokeLinecap="round"
            transform={`translate(${f1(lookX * 8)} 0) rotate(${f1(-bounce * 7 - lookX * 3)} 500 230)`}
          />

          {/* scarf band, stripe and knot */}
          <path
            d="M318 682 C400 742 600 742 682 682 L700 744 C610 812 390 812 300 744 Z"
            fill={SCARF}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M322 724 C410 784 590 784 678 724"
            fill="none"
            stroke={STAR}
            strokeWidth={sw * 0.7}
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d="M408 748 C400 724 360 714 338 732 C316 752 324 788 350 796 C378 806 410 782 408 748 Z"
            fill={SCARF}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />

          {/* cheeks */}
          {[338, 662].map((ccx) => (
            <ellipse
              key={ccx}
              cx={ccx + cx}
              cy={548 - cheekLift}
              rx={52 * (1 + talk * 0.04)}
              ry={30 * (1 + talk * 0.1)}
              fill={EAR}
              opacity={0.95}
            />
          ))}

          {/* smile, left of the trunk */}
          <g transform={`translate(${f1(tx)} 0) translate(442 640) scale(${f1(1 + 0.12 * mouthOpen)} ${f1(1 + 0.5 * mouthOpen)}) translate(-442 -640)`}>
            <path d="M402 618 C408 672 458 694 482 664 C462 660 430 646 402 618 Z" fill={INK} />
            <path d="M426 660 C440 676 462 680 474 670 C458 664 442 658 426 660 Z" fill={TONGUE} />
          </g>

          {/* trunk */}
          <g transform={`translate(${f1(tx)} 0)`}>
            <path d={trunk.fill} fill={BODY} />
            <path d={trunk.side} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
            {trunk.wrinkles.map((d) => (
              <path key={d} d={d} fill="none" stroke={INK} strokeWidth={sw * 0.55} strokeLinecap="round" />
            ))}
            <ellipse
              cx={trunk.tip[0]}
              cy={trunk.tip[1]}
              rx={17 * (1 + trunk.flare * 0.45)}
              ry={24 * (1 + trunk.flare * 0.35)}
              transform={`rotate(${f1(trunk.tipAngle)} ${f1(trunk.tip[0])} ${f1(trunk.tip[1])})`}
              fill={trunk.flare > 0.5 ? INK : NOSTRIL}
              opacity={trunk.flare > 0.5 ? 0.85 : 1}
            />
          </g>

          {/* eyes */}
          {[404, 596].map((ecx) => {
            const x = ecx + fx;
            if (closed) {
              return (
                <path
                  key={ecx}
                  d={`M${x - 38} 448 Q${x} 476 ${x + 38} 448`}
                  fill="none"
                  stroke={INK}
                  strokeWidth={sw * 0.9}
                  strokeLinecap="round"
                />
              );
            }
            const hl = Math.max(0, 1 - blink * 1.8);
            return (
              <g key={ecx} transform={`translate(${f1(x)} 458) scale(1 ${eyeScale.toFixed(3)}) translate(${f1(-x)} -458)`}>
                <ellipse cx={x} cy={452} rx={42} ry={54} fill={INK} />
                <circle cx={x + 15} cy={433} r={16} fill={WHITE} opacity={hl} />
                <circle cx={x - 13} cy={472} r={7} fill={WHITE} opacity={hl} />
              </g>
            );
          })}

          {/* brows */}
          <path
            d="M368 372 Q404 352 438 366 M562 366 Q596 352 632 372"
            fill="none"
            stroke={INK}
            strokeWidth={sw * 0.7}
            strokeLinecap="round"
            transform={`translate(${f1(fx)} ${f1(-pose.trunkUp * 14 - talk * 6)})`}
          />
        </g>
      </g>
    </g>
  );
};

