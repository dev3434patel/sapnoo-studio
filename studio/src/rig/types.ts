// Shared rig pattern for every Sapnoo character (Sapnoo now; Taara, Nani and
// Pip later). A rig is an SVG <g> drawn in its own "rig units" and placed in
// a scene by its ground point:
//
//   <Character x={960} y={900} scale={0.3} strokePx={4} {...pose} />
//
// - `x`, `y`  screen pixels of the point between the feet (the anchor).
// - `scale`   rig units → screen pixels.
// - `strokePx` ink outline width in screen pixels (bible: 3–4 px at 1080p);
//   the rig divides by `scale` so outlines stay the same on screen at any size.
// - Pose values are plain numbers so a scene can drive them per frame with
//   interpolate()/spring(); a rig never calls useCurrentFrame() itself.

export type RigPlacement = {
  x: number;
  y: number;
  scale: number;
  strokePx?: number;
  /** mirror horizontally (face the other way) */
  flipX?: boolean;
};

export type Pt = {x: number; y: number};

/** 2D affine matrix [a, b, c, d, e, f] like SVG's matrix(). */
export type Mat = [number, number, number, number, number, number];

export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];

export const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

export const translate = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
export const scaleAbout = (sx: number, sy: number, cx: number, cy: number): Mat =>
  mul(translate(cx, cy), mul([sx, 0, 0, sy, 0, 0], translate(-cx, -cy)));
export const rotateAbout = (deg: number, cx: number, cy: number): Mat => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return mul(translate(cx, cy), mul([c, s, -s, c, 0, 0], translate(-cx, -cy)));
};

export const apply = (m: Mat, p: Pt): Pt => ({
  x: m[0] * p.x + m[2] * p.y + m[4],
  y: m[1] * p.x + m[3] * p.y + m[5],
});

export const matrixAttr = (m: Mat) =>
  `matrix(${m.map((v) => Number(v.toFixed(5))).join(' ')})`;

/** Placement matrix: rig units (anchored at `anchor`) → screen pixels. */
export const placementMatrix = (p: RigPlacement, anchor: Pt): Mat =>
  mul(
    translate(p.x, p.y),
    mul([p.flipX ? -p.scale : p.scale, 0, 0, p.scale, 0, 0], translate(-anchor.x, -anchor.y)),
  );

/** SVG ids must be unique per instance and safe inside url(#…). */
export const safeId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export const f1 = (v: number) => v.toFixed(1);
