// Shared, mutable scroll state. ScrollTrigger writes `progress`, the 3D stepper reads it
// every frame and derives a camera/part pose. Nothing here goes through React state.

export interface Progress {
  cutIn: number;
  cut: number;
  svcIn: number;
  svc: number;
  procIn: number;
  proofIn: number;
  workIn: number;
  contactIn: number;
  contact: number;
}

export const progress: Progress = {
  cutIn: 0,
  cut: 0,
  svcIn: 0,
  svc: 0,
  procIn: 0,
  proofIn: 0,
  workIn: 0,
  contactIn: 0,
  contact: 0,
};

export const ZERO_PROGRESS: Progress = { ...progress };

/** Pointer position, -1..1 on both axes. */
export const pointer = { x: 0, y: 0 };

export interface Pose {
  partX: number;
  partY: number;
  rotX: number;
  rotZ: number;
  spread: number;
  focus: number;
  cut: number;
  camX: number;
  camZ: number;
  dim: number;
  glow: number;
}

export const POSE_KEYS = [
  "partX",
  "partY",
  "rotX",
  "rotZ",
  "spread",
  "focus",
  "cut",
  "camX",
  "camZ",
  "dim",
  "glow",
] as const satisfies readonly (keyof Pose)[];

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Distance between ring centres along the axis when fully spread. */
export const RING_PITCH = 1.7;

/**
 * Chapter choreography. Each chapter blends the previous pose into its own, in page order,
 * so the result is the same for a given scroll position whichever way the visitor scrolls.
 */
export function derivePose(p: Progress, aspect: number): Pose {
  const a = ease(p.cutIn);
  const s = ease(p.svcIn);
  const pr = ease(p.procIn);
  const pf = ease(p.proofIn);
  const w = ease(p.workIn);
  const k = ease(p.contactIn);
  const push = ease(p.contact);

  // 0 on wide screens, 1 on tall phone screens.
  const narrow = clamp01((1 - aspect) / 0.4);
  const side = 1 - narrow;

  const partX = mix(mix(1.75, -1.75, a), 0, s) * side;
  const wideY = 0.5 * s * (1 - pf);
  const narrowY = mix(mix(mix(-1.5, -1.35, a), 0.95, s), 0, Math.max(pf, k));
  const partY = mix(wideY, narrowY, narrow);

  let rotZ = mix(-0.45, -0.2, a);
  rotZ = mix(rotZ, -Math.PI / 2, s);
  rotZ = mix(rotZ, -0.45, pf);
  rotZ = mix(rotZ, 0, k);
  const rotX = mix(0.2 * (1 - s) + 0.2 * pf, Math.PI / 2, k);

  const spread = s * (1 - pf);
  const focus = p.svc * 3;

  let camZ = mix(7.6, 6.6, a);
  camZ = mix(camZ, 5.4, s);
  camZ = mix(camZ, 9.5, pr);
  camZ = mix(camZ, 6.2, pf);
  camZ = mix(camZ, 7, k);
  camZ *= 1 + 0.55 * narrow;
  camZ = mix(camZ, -2.6, push);

  const camX = (focus - 1.5) * RING_PITCH * s * (1 - pr);

  let dim = mix(1, 0.3, pr);
  dim = mix(dim, 0.55, pf);
  dim = mix(dim, 0.2, w);
  dim = mix(dim, 1, k);

  return { partX, partY, rotX, rotZ, spread, focus, cut: p.cut, camX, camZ, dim, glow: k };
}
