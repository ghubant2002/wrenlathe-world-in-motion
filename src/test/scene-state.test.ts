import { describe, expect, it } from "vitest";
import { derivePose, ZERO_PROGRESS } from "../lib/scene-state";

describe("scroll choreography", () => {
  it("opens four sections and reassembles them for proof", () => {
    expect(derivePose({ ...ZERO_PROGRESS, svcIn: 1 }, 1.6).spread).toBe(1);
    expect(derivePose({ ...ZERO_PROGRESS, svcIn: 1, proofIn: 1 }, 1.6).spread).toBe(0);
  });
  it("passes through the bore at the end", () => {
    const p = derivePose({ ...ZERO_PROGRESS, contactIn: 1, contact: 1 }, 1.6);
    expect(p.camZ).toBeCloseTo(-2.6);
    expect(p.rotX).toBeCloseTo(Math.PI / 2);
  });
  it("keeps the phone's cutting part above its bottom-aligned text", () => {
    const p = derivePose({ ...ZERO_PROGRESS, cutIn: 1 }, 390 / 844);
    expect(p.partY).toBeGreaterThan(1);
  });
});
