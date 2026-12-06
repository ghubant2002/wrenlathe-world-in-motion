// The Wrenlathe part: hexagonal bar stock turned into a four-section machined form.
// Pure maths, no three.js, so the 3D scene and the no-WebGL drawing share one profile.

export const HALF = 1.6;
export const SEG_LEN = 0.8;
export const SEG_COUNT = 4;
export const BORE = 0.3;

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Hex bar stock: 1.0 across the corners, 0.866 across the flats. */
export function rawRadius(phi: number): number {
  const sector = Math.PI / 3;
  const m = ((phi % sector) + sector) % sector;
  return 0.866 / Math.cos(m - sector / 2);
}

/** Finished radius for section `seg` (0..3) at angle `phi` and height `u` (0..1) in it. */
export function finishedRadius(seg: number, phi: number, u: number): number {
  if (seg === 0) {
    // Flange with two relief grooves, necking down.
    let r = 0.84 - 0.26 * smooth(0.46, 0.66, u);
    r -= 0.04 * (smooth(0.1, 0.16, u) - smooth(0.24, 0.3, u));
    r -= 0.035 * (smooth(0.74, 0.8, u) - smooth(0.86, 0.92, u));
    r -= 0.07 * (1 - smooth(0, 0.07, u));
    return r;
  }
  if (seg === 1) {
    // Turned ball section.
    return 0.48 + 0.32 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
  }
  if (seg === 2) {
    // Fluted collar with chamfered ends.
    let r = 0.7 - 0.1 * (1 - smooth(0, 0.12, u)) - 0.1 * smooth(0.88, 1, u);
    const flute = smooth(0.12, 0.24, u) * (1 - smooth(0.76, 0.88, u));
    r *= 1 + 0.05 * Math.cos(12 * phi) * flute;
    return r;
  }
  // Stepped nose.
  return 0.62 - 0.1 * smooth(0.28, 0.36, u) - 0.1 * smooth(0.6, 0.68, u) - 0.06 * smooth(0.9, 1, u);
}

/** Finished radius at an axis position, used to place the cutting tool. */
export function finishedRadiusAtY(y: number): number {
  const c = Math.min(HALF - 1e-4, Math.max(-HALF, y));
  const seg = Math.min(SEG_COUNT - 1, Math.floor((c + HALF) / SEG_LEN));
  const u = (c + HALF) / SEG_LEN - seg;
  return finishedRadius(seg, Math.PI / 12, u);
}
