import * as THREE from "three";
import { BORE, HALF, SEG_LEN, finishedRadius, rawRadius, smooth } from "@/lib/part-profile";

type RGB = readonly [number, number, number];
const STEEL: RGB = [0.78, 0.8, 0.84];
const BRASS: RGB = [0.88, 0.66, 0.34];
const GUNMETAL: RGB = [0.44, 0.46, 0.5];
const RAW: RGB = [0.17, 0.16, 0.15];
const FINISH: readonly RGB[] = [STEEL, BRASS, GUNMETAL, BRASS];

type RowKind = "capIn" | "capOut" | "outer" | "bore";
interface Row {
  kind: RowKind;
  u: number;
  ny: number;
}

export interface PartSegment {
  geometry: THREE.BufferGeometry;
  pos: Float32Array;
  nor: Float32Array;
  col: Float32Array;
  rawPos: Float32Array;
  finPos: Float32Array;
  rawNor: Float32Array;
  finNor: Float32Array;
  rawCol: Float32Array;
  finCol: Float32Array;
  ys: Float32Array;
  last: number;
}

/** Outward surface normal of r(phi, u) by central differences, written at out[o..o+2]. */
function surfaceNormal(
  rf: (phi: number, u: number) => number,
  phi: number,
  u: number,
  out: Float32Array,
  o: number,
) {
  const dp = 0.004;
  const u1 = Math.min(1, u + 0.004);
  const u0 = Math.max(0, u - 0.004);
  const ra = rf(phi + dp, u);
  const rb = rf(phi - dp, u);
  const rc = rf(phi, u1);
  const rd = rf(phi, u0);
  const s = Math.sin(phi);
  const c = Math.cos(phi);
  const tx = ra * Math.sin(phi + dp) - rb * Math.sin(phi - dp);
  const tz = ra * Math.cos(phi + dp) - rb * Math.cos(phi - dp);
  const ux = (rc - rd) * s;
  const uy = (u1 - u0) * SEG_LEN;
  const uz = (rc - rd) * c;
  let nx = -tz * uy;
  let ny = tz * ux - tx * uz;
  let nz = tx * uy;
  if (nx * s + nz * c < 0) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }
  const len = Math.hypot(nx, ny, nz) || 1;
  out[o] = nx / len;
  out[o + 1] = ny / len;
  out[o + 2] = nz / len;
}

/** One hollow section of the part, holding both its raw-stock and finished shapes. */
export function buildSegment(seg: number, radial: number, rows: number): PartSegment {
  const y0 = -HALF + seg * SEG_LEN;
  const list: Row[] = [
    { kind: "capIn", u: 0, ny: -1 },
    { kind: "capOut", u: 0, ny: -1 },
  ];
  for (let j = 0; j <= rows; j++) list.push({ kind: "outer", u: j / rows, ny: 0 });
  list.push(
    { kind: "capOut", u: 1, ny: 1 },
    { kind: "capIn", u: 1, ny: 1 },
    { kind: "bore", u: 1, ny: 0 },
    { kind: "bore", u: 0, ny: 0 },
  );

  const cols = radial + 1;
  const n = list.length * cols;
  const rawPos = new Float32Array(n * 3);
  const finPos = new Float32Array(n * 3);
  const rawNor = new Float32Array(n * 3);
  const finNor = new Float32Array(n * 3);
  const rawCol = new Float32Array(n * 3);
  const finCol = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const ys = new Float32Array(n);
  const finish = FINISH[seg] ?? STEEL;
  const rawFn = (phi: number) => rawRadius(phi);
  const finFn = (phi: number, u: number) => finishedRadius(seg, phi, u);

  list.forEach((row, r) => {
    const y = y0 + row.u * SEG_LEN;
    const inner = row.kind === "bore" || row.kind === "capIn";
    const shade = row.kind === "bore" ? 0.7 : 1;
    for (let i = 0; i < cols; i++) {
      const phi = (i / radial) * Math.PI * 2;
      const s = Math.sin(phi);
      const c = Math.cos(phi);
      const v = r * cols + i;
      const o = v * 3;
      const rr = inner ? BORE : rawFn(phi);
      const rf = inner ? BORE : finFn(phi, row.u);
      rawPos[o] = rr * s;
      rawPos[o + 1] = y;
      rawPos[o + 2] = rr * c;
      finPos[o] = rf * s;
      finPos[o + 1] = y;
      finPos[o + 2] = rf * c;

      if (row.kind === "outer") {
        surfaceNormal(rawFn, phi, row.u, rawNor, o);
        surfaceNormal(finFn, phi, row.u, finNor, o);
      } else if (row.kind === "bore") {
        rawNor[o] = finNor[o] = -s;
        rawNor[o + 2] = finNor[o + 2] = -c;
      } else {
        rawNor[o + 1] = finNor[o + 1] = row.ny;
      }

      for (let k = 0; k < 3; k++) {
        rawCol[o + k] = (RAW[k] ?? 0) * shade;
        finCol[o + k] = (finish[k] ?? 0) * shade;
      }
      uv[v * 2] = (i / radial) * 4;
      uv[v * 2 + 1] = (y + HALF) * 2.2;
      ys[v] = y;
    }
  });

  const index: number[] = [];
  for (let r = 0; r < list.length - 1; r++) {
    for (let i = 0; i < radial; i++) {
      const a = r * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      index.push(a, b, c, b, d, c);
    }
  }

  const pos = rawPos.slice();
  const nor = rawNor.slice();
  const col = rawCol.slice();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, y0 + SEG_LEN / 2, 0), 1.3);

  return { geometry, pos, nor, col, rawPos, finPos, rawNor, finNor, rawCol, finCol, ys, last: NaN };
}

/** Everything above `front` on the axis is finished, everything below is still raw stock. */
export function applyCut(seg: PartSegment, front: number) {
  if (Math.abs(front - seg.last) < 1e-4) return;
  seg.last = front;
  const { pos, nor, col, rawPos, finPos, rawNor, finNor, rawCol, finCol, ys } = seg;
  for (let v = 0; v < ys.length; v++) {
    const t = smooth(front - 0.02, front + 0.07, ys[v] ?? 0);
    const o = v * 3;
    const q = 1 - t;
    for (let k = 0; k < 3; k++) {
      const i = o + k;
      pos[i] = (rawPos[i] ?? 0) * q + (finPos[i] ?? 0) * t;
      col[i] = (rawCol[i] ?? 0) * q + (finCol[i] ?? 0) * t;
    }
    const nx = (rawNor[o] ?? 0) * q + (finNor[o] ?? 0) * t;
    const ny = (rawNor[o + 1] ?? 0) * q + (finNor[o + 1] ?? 0) * t;
    const nz = (rawNor[o + 2] ?? 0) * q + (finNor[o + 2] ?? 0) * t;
    const len = Math.hypot(nx, ny, nz) || 1;
    nor[o] = nx / len;
    nor[o + 1] = ny / len;
    nor[o + 2] = nz / len;
  }
  for (const name of ["position", "normal", "color"] as const) {
    const attr = seg.geometry.getAttribute(name);
    attr.needsUpdate = true;
  }
}
