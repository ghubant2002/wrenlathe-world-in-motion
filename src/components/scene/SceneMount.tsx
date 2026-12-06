import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { HALF, finishedRadiusAtY } from "@/lib/part-profile";

const Scene = lazy(() => import("./Scene"));

/** Side-on drawing of the part, shown when the device cannot run the 3D scene. */
function PartDrawing() {
  const pts: string[] = [];
  const back: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const y = -HALF + (i / 160) * HALF * 2;
    const r = finishedRadiusAtY(y);
    pts.push(`${(y * 100).toFixed(1)},${(-r * 100).toFixed(1)}`);
    back.unshift(`${(y * 100).toFixed(1)},${(r * 100).toFixed(1)}`);
  }
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center opacity-40"
      aria-hidden="true"
    >
      <svg viewBox="-200 -120 400 240" className="w-[min(90vw,60rem)] -rotate-[20deg] text-brass">
        <polygon
          points={[...pts, ...back].join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <line
          x1="-190"
          x2="190"
          y1="0"
          y2="0"
          stroke="currentColor"
          strokeWidth="0.6"
          strokeDasharray="10 4 2 4"
        />
      </svg>
    </div>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <PartDrawing /> : this.props.children;
  }
}

/** Loads the 3D scene after first paint, in the browser only, with a drawn fallback. */
export function SceneMount({ reduced }: { reduced: boolean }) {
  const [mode, setMode] = useState<"pending" | "webgl" | "none">("pending");

  useEffect(() => {
    let ok = false;
    try {
      const c = document.createElement("canvas");
      ok = Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
    } catch {
      ok = false;
    }
    setMode(ok ? "webgl" : "none");
  }, []);

  if (mode === "pending") return null;
  if (mode === "none") return <PartDrawing />;
  return (
    <SceneBoundary>
      <Suspense fallback={null}>
        <Scene reduced={reduced} />
      </Suspense>
    </SceneBoundary>
  );
}
