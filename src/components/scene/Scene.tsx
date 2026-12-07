import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { HALF, SEG_COUNT, finishedRadiusAtY } from "@/lib/part-profile";
import {
  POSE_KEYS,
  ZERO_PROGRESS,
  derivePose,
  pointer,
  progress,
  type Pose,
} from "@/lib/scene-state";
import { applyCut, buildSegment } from "./part-geometry";

// Feel constants.
const POSE_DAMP = 6;
const LEAN_DAMP = 3;
const SPIN_IDLE = 0.28;
const SPIN_CUT = 7;
// Negative: the tool sits on the side away from the copy, so sparks fly off-screen.
const TOOL_ANGLE = -0.7;
const SPARK_GRAVITY = 6;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function makeBrushedTexture() {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    for (let y = 0; y < c.height; y++) {
      const g = 150 + Math.floor(Math.random() * 95);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(0, y, c.width, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(206,92,34,1)");
    g.addColorStop(0.25, "rgba(150,56,18,0.8)");
    g.addColorStop(0.6, "rgba(80,26,10,0.35)");
    g.addColorStop(1, "rgba(60,16,6,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SparkSim {
  pos: Float32Array;
  vel: Float32Array;
  life: Float32Array;
  max: Float32Array;
  hot: Uint8Array;
}

function makeSparks(count: number): SparkSim {
  const sim: SparkSim = {
    pos: new Float32Array(count * 3),
    vel: new Float32Array(count * 3),
    life: new Float32Array(count),
    max: new Float32Array(count).fill(1),
    hot: new Uint8Array(count),
  };
  // Stagger the first spawn so particles do not appear in one burst.
  for (let i = 0; i < count; i++) sim.life[i] = -Math.random() * 2;
  return sim;
}

const dummy = new THREE.Object3D();
const lookTarget = new THREE.Vector3();
const sparkColor = new THREE.Color();

function stepSparks(
  mesh: THREE.InstancedMesh,
  sim: SparkSim,
  dt: number,
  cutting: boolean,
  tip: THREE.Vector3,
) {
  const { pos, vel, life, max, hot } = sim;
  const rdx = Math.sin(TOOL_ANGLE);
  const rdz = Math.cos(TOOL_ANGLE);
  const tdx = -Math.cos(TOOL_ANGLE);
  const tdz = Math.sin(TOOL_ANGLE);
  for (let i = 0; i < life.length; i++) {
    const o = i * 3;
    let l = (life[i] ?? 0) - dt;
    if (l <= 0) {
      if (cutting) {
        const along = 2 + Math.random() * 4;
        const out = 0.4 + Math.random() * 1.8;
        pos[o] = tip.x;
        pos[o + 1] = tip.y;
        pos[o + 2] = tip.z;
        vel[o] = tdx * along + rdx * out + (Math.random() - 0.5) * 0.8;
        vel[o + 1] = -0.6 + Math.random() * 2.4;
        vel[o + 2] = tdz * along + rdz * out + (Math.random() - 0.5) * 0.8;
        l = 0.25 + Math.random() * 0.55;
        hot[i] = 1;
      } else {
        pos[o] = (Math.random() - 0.5) * 4.6;
        pos[o + 1] = (Math.random() - 0.5) * 4.4;
        pos[o + 2] = (Math.random() - 0.5) * 2.6;
        vel[o] = (Math.random() - 0.5) * 0.08;
        vel[o + 1] = 0.04 + Math.random() * 0.12;
        vel[o + 2] = (Math.random() - 0.5) * 0.08;
        l = 3 + Math.random() * 4;
        hot[i] = 0;
      }
      max[i] = l;
    }
    life[i] = l;
    const isHot = hot[i] === 1;
    if (isHot) vel[o + 1] = (vel[o + 1] ?? 0) - SPARK_GRAVITY * dt;
    const px = (pos[o] ?? 0) + (vel[o] ?? 0) * dt;
    const py = (pos[o + 1] ?? 0) + (vel[o + 1] ?? 0) * dt;
    const pz = (pos[o + 2] ?? 0) + (vel[o + 2] ?? 0) * dt;
    pos[o] = px;
    pos[o + 1] = py;
    pos[o + 2] = pz;

    const age = l / (max[i] ?? 1);
    dummy.position.set(px, py, pz);
    if (isHot) {
      lookTarget.set(px + (vel[o] ?? 0), py + (vel[o + 1] ?? 0), pz + (vel[o + 2] ?? 0));
      dummy.lookAt(lookTarget);
      dummy.scale.set(age, age, 0.35 + age * 1.1);
      sparkColor.setRGB(2.6 * age + 0.4, 1.15 * age + 0.1, 0.32 * age);
    } else {
      const fade = Math.sin(Math.PI * age);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.8, 0.8, 0.07);
      sparkColor.setRGB(0.95 * fade, 0.55 * fade, 0.25 * fade);
    }
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, sparkColor);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

interface WorldProps {
  wrap: RefObject<HTMLDivElement | null>;
  low: boolean;
  reduced: boolean;
}

function World({ wrap, low, reduced }: WorldProps) {
  const segments = useMemo(
    () =>
      Array.from({ length: SEG_COUNT }, (_, i) => buildSegment(i, low ? 96 : 144, low ? 34 : 56)),
    [low],
  );
  const sparkCount = low ? 70 : 220;
  const sim = useMemo(() => makeSparks(sparkCount), [sparkCount]);

  const material = useMemo(() => {
    const tex = makeBrushedTexture();
    const m = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      metalness: 1,
      roughness: 0.36,
      roughnessMap: tex,
      bumpMap: tex,
      bumpScale: 0.35,
      envMapIntensity: 1.15,
    });
    // Raw stock (dark vertex colour) stays dull; freshly cut metal is bright.
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.6, roughnessFactor, smoothstep(0.34, 0.44, vColor.g));`,
      );
    };
    return m;
  }, []);
  const glowTex = useMemo(() => makeGlowTexture(), []);

  useEffect(
    () => () => {
      segments.forEach((s) => s.geometry.dispose());
    },
    [segments],
  );
  useEffect(
    () => () => {
      material.roughnessMap?.dispose();
      material.dispose();
      glowTex.dispose();
    },
    [material, glowTex],
  );

  const rig = useRef<THREE.Group>(null);
  const lean = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const tool = useRef<THREE.Group>(null);
  const toolLight = useRef<THREE.PointLight>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const sparks = useRef<THREE.InstancedMesh>(null);
  const pose = useRef<Pose | null>(null);
  const heat = useRef(0);
  const tip = useMemo(() => new THREE.Vector3(), []);
  const ready = useRef(false);

  // The single stepper: pose, cut, spin, tool, sparks, in that order.
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const target = derivePose(reduced ? ZERO_PROGRESS : progress, aspect);
    let p = pose.current;
    if (!p) {
      p = { ...target };
      pose.current = p;
    } else {
      const k = 1 - Math.exp(-POSE_DAMP * dt);
      for (const key of POSE_KEYS) p[key] += (target[key] - p[key]) * k;
    }

    state.camera.position.set(p.camX, 0, p.camZ);
    rig.current?.position.set(p.partX, p.partY, 0);
    if (lean.current) {
      const k = 1 - Math.exp(-LEAN_DAMP * dt);
      const free = reduced ? 0 : 1 - p.glow;
      lean.current.rotation.y += (pointer.x * 0.22 * free - lean.current.rotation.y) * k;
      lean.current.rotation.x += (pointer.y * 0.12 * free - lean.current.rotation.x) * k;
    }
    tilt.current?.rotation.set(p.rotX, 0, p.rotZ);

    const front = mix(HALF + 0.15, -HALF - 0.15, p.cut);
    for (const seg of segments) applyCut(seg, front);
    const cutting = !reduced && p.cut > 0.004 && p.cut < 0.996;
    heat.current += ((cutting ? 1 : 0) - heat.current) * (1 - Math.exp(-4 * dt));

    if (spin.current && !reduced) {
      spin.current.rotation.y += dt * mix(SPIN_IDLE, SPIN_CUT, heat.current);
    }

    meshes.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.position.y = (i - 1.5) * p.spread * 0.9;
      const d = p.focus - i;
      const s = 1 + 0.1 * Math.exp(-d * d * 2.5) * p.spread;
      mesh.scale.set(s, 1, s);
    });

    const r = finishedRadiusAtY(front) + 0.012;
    tip.set(Math.sin(TOOL_ANGLE) * r, front, Math.cos(TOOL_ANGLE) * r);
    if (tool.current) {
      tool.current.visible = heat.current > 0.02;
      tool.current.position.copy(tip);
      // Retract the tool along its own axis when it is not cutting.
      tool.current.translateX((1 - heat.current) * 0.9);
    }
    if (toolLight.current) toolLight.current.intensity = heat.current * 9;
    if (glow.current) glow.current.opacity = p.glow;

    if (sparks.current && !reduced) stepSparks(sparks.current, sim, dt, cutting, tip);

    if (wrap.current) {
      wrap.current.style.opacity = String(reduced ? 0.55 : p.dim);
      if (!ready.current) {
        ready.current = true;
        wrap.current.dataset["sceneReady"] = "true";
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-4, 6, 5]} intensity={2.2} color="#fff1dc" />
      <directionalLight position={[5, -2, -4]} intensity={1.1} color="#9db4d8" />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#fff4e2"
          position={[0, 6, 2]}
          scale={[9, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#a9c0e6"
          position={[-7, 1, 1]}
          scale={[2, 9, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffb070"
          position={[7, -1, 2]}
          scale={[1.5, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1}
          color="#ffffff"
          position={[0, -5, 4]}
          scale={[10, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#ffe9cf"
          position={[0, 1, 8]}
          scale={5}
          target={[0, 0, 0]}
        />
      </Environment>

      <group ref={rig}>
        <group ref={lean}>
          <group ref={tilt}>
            <group ref={spin}>
              {segments.map((seg, i) => (
                <mesh
                  key={i}
                  ref={(m) => {
                    meshes.current[i] = m;
                  }}
                  geometry={seg.geometry}
                  material={material}
                  frustumCulled={false}
                />
              ))}
            </group>

            <group ref={tool} rotation-y={TOOL_ANGLE - Math.PI / 2} visible={false}>
              <mesh position={[0.07, 0, 0]} rotation-z={-Math.PI / 2}>
                <coneGeometry args={[0.07, 0.14, 4]} />
                <meshStandardMaterial
                  color="#2a2422"
                  emissive="#ff6a1c"
                  emissiveIntensity={2.4}
                  roughness={0.5}
                />
              </mesh>
              <mesh position={[0.7, 0, 0]}>
                <boxGeometry args={[1.15, 0.16, 0.16]} />
                <meshStandardMaterial color="#3a3c42" metalness={1} roughness={0.45} />
              </mesh>
              <pointLight ref={toolLight} color="#ff7a2c" intensity={0} distance={3.5} decay={2} />
            </group>

            <instancedMesh
              ref={sparks}
              args={[undefined, undefined, sparkCount]}
              frustumCulled={false}
              visible={!reduced}
            >
              <boxGeometry args={[0.014, 0.014, 0.2]} />
              <meshBasicMaterial
                toneMapped={false}
                transparent
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </instancedMesh>
          </group>
        </group>
      </group>

      {/* The warm light at the end of the bore, seen during the contact fly-through. */}
      <mesh position={[0, 0, -8]}>
        <planeGeometry args={[22, 22]} />
        <meshBasicMaterial
          ref={glow}
          map={glowTex}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

export default function Scene({ reduced }: { reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  // This module only loads in the browser (lazy, after mount), so reading window here is safe.
  const [low] = useState(() => window.innerWidth < 768 || navigator.hardwareConcurrency <= 4);
  const [dpr, setDpr] = useState(() => (low ? 1 : Math.min(window.devicePixelRatio, 1.5)));

  return (
    <div ref={wrap} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ fov: 35, near: 0.05, far: 60, position: [0, 0, 7.6] }}
        gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduced ? "demand" : "always"}
      >
        <World wrap={wrap} low={low} reduced={reduced} />
        {/* One step down only: repeated resolution changes make Safari flicker. */}
        <PerformanceMonitor onDecline={() => setDpr(1)} />
      </Canvas>
    </div>
  );
}
