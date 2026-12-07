import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { progress } from "@/lib/scene-state";
import { LogoMark, Magnetic } from "./chrome";
import { MANIFESTO, PROCESS, SERVICES, STATS, WORK } from "./content";
import { useSite } from "./site-context";

function Callout({ n, children }: { n: string; children: string }) {
  return (
    <p className="label-mono flex items-center gap-3 text-muted-foreground" data-reveal>
      <span className="text-ember">{n}</span>
      <span className="h-px w-10 bg-border" />
      {children}
    </p>
  );
}

const HERO_LINES = ["Software,", "machined to", "tolerance."];

export function Hero() {
  const { ready, scrollTo } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) {
        gsap.set(".hero-line", { yPercent: 115 });
        gsap.set(".hero-fade", { opacity: 0, y: 24 });
        return;
      }
      const fast = prefersReducedMotion();
      gsap.to(".hero-line", {
        yPercent: 0,
        duration: fast ? 0.01 : 1.3,
        ease: "expo.out",
        stagger: fast ? 0 : 0.11,
      });
      gsap.to(".hero-fade", {
        opacity: 1,
        y: 0,
        duration: fast ? 0.01 : 1,
        ease: "power3.out",
        stagger: fast ? 0 : 0.08,
        delay: fast ? 0 : 0.5,
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section
      id="hero"
      ref={root}
      className="relative flex min-h-svh flex-col justify-between px-5 pb-8 pt-28 md:px-10 md:pb-10 md:pt-36"
    >
      <div>
        <p className="hero-fade label-mono flex items-center gap-3 text-muted-foreground">
          <span className="text-ember">01</span>
          <span className="h-px w-10 bg-border" />
          Engineering firm · Cloud, AI, security, product
        </p>
        <h1 className="display mt-6 text-[clamp(3.25rem,10.5vw,10.5rem)] md:mt-10">
          {HERO_LINES.map((line) => (
            <span key={line} className="block overflow-hidden pb-[0.12em]">
              <span className="hero-line block">{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-6 max-w-md text-base text-muted-foreground md:mt-8 md:text-lg">
          Wrenlathe builds the platforms, models and products that other companies run on, for teams
          that cannot afford downtime.
        </p>
        <div className="hero-fade mt-8 flex flex-wrap items-center gap-4">
          <Magnetic>
            <a
              href="#contact"
              data-cursor="Go"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("contact");
              }}
              className="label-mono inline-flex items-center gap-3 rounded-full bg-primary px-6 py-4 text-primary-foreground"
            >
              Start a project <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
          <a
            href="#cut"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("cut");
            }}
            className="label-mono border-b border-border py-2 text-foreground transition-colors hover:border-ember hover:text-ember"
          >
            Watch the cut
          </a>
        </div>
      </div>

      <div className="hero-fade mt-12 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 md:grid-cols-4">
        {[
          ["Stock", "Hex bar, 6-flat"],
          ["Tolerance", "±0.002"],
          ["Spindle", "2400 rpm"],
          ["Next", "Scroll to cut ↓"],
        ].map(([k, v]) => (
          <div key={k}>
            <p className="label-mono text-muted-foreground">{k}</p>
            <p className="mt-1 font-mono text-sm text-foreground">{v}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const WORDS = MANIFESTO.split(" ");

export function Cut() {
  const root = useRef<HTMLElement>(null);
  const readout = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => (progress.cutIn = s.progress),
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => {
          progress.cut = s.progress;
          if (readout.current) {
            readout.current.textContent = `${(s.progress * 100).toFixed(1)}%`;
          }
        },
      });
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".cut-word",
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: {
            trigger: root.current,
            start: "top 30%",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="cut" ref={root} className="relative h-[320vh]">
      <div className="sticky top-0 flex h-svh flex-col justify-end px-5 pb-10 md:justify-center md:px-10 md:pb-0">
        <div className="md:ml-auto md:w-[52%] lg:pr-14">
          <Callout n="02">The cut</Callout>
          <p className="mt-6 font-display text-[clamp(1.6rem,3.4vw,3.4rem)] font-medium leading-[1.08] tracking-tight">
            {WORDS.map((w, i) => (
              <span key={i} className="cut-word">
                {w}{" "}
              </span>
            ))}
          </p>
          <div className="mt-8 flex items-center gap-4 border-t border-border pt-4">
            <span className="label-mono text-muted-foreground">Pass complete</span>
            <span ref={readout} className="font-mono text-sm tabular-nums text-ember">
              0.0%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => (progress.svcIn = s.progress),
      });
      let last = 0;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => {
          progress.svc = s.progress;
          const next = Math.min(SERVICES.length - 1, Math.floor(s.progress * SERVICES.length));
          if (next !== last) {
            last = next;
            setActive(next);
          }
        },
      });
    },
    { scope: root },
  );

  return (
    <section id="services" ref={root} className="relative h-[420vh]">
      <div className="sticky top-0 flex h-svh flex-col justify-between px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28">
        <div className="flex items-start justify-between gap-6">
          <Callout n="03">Capabilities · one part, four sections</Callout>
          <p className="font-mono text-sm tabular-nums text-muted-foreground">
            <span className="text-foreground">0{active + 1}</span> / 0{SERVICES.length}
          </p>
        </div>

        <div className="relative h-[19rem] md:h-[15rem]">
          {SERVICES.map((s, i) => (
            <article
              key={s.code}
              aria-hidden={i !== active}
              className={cn(
                "absolute inset-x-0 bottom-0 grid gap-5 transition-all duration-700 ease-out md:grid-cols-[1.25fr_1fr_auto] md:items-end md:gap-10",
                i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
              )}
            >
              <div>
                <p className="label-mono text-ember">{s.code}</p>
                <h2 className="display mt-3 text-[clamp(2rem,5vw,4.75rem)]">{s.title}</h2>
              </div>
              <div>
                <p className="max-w-md text-sm text-muted-foreground md:text-base">{s.body}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {s.points.map((p) => (
                    <li key={p} className="label-mono rounded-full border border-border px-3 py-1.5 text-foreground">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="hidden border-l border-border pl-5 font-mono text-sm text-brass md:block">
                {s.spec}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => (progress.procIn = s.progress),
      });
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const el = track.current;
        if (!el) return;
        const scrub = { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 };
        gsap.to(el, {
          x: () => -(el.scrollWidth - window.innerWidth),
          ease: "none",
          scrollTrigger: { ...scrub, invalidateOnRefresh: true },
        });
        gsap.fromTo(".proc-ruler", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: scrub });
      });
    },
    { scope: root },
  );

  return (
    <section id="process" ref={root} className="relative lg:h-[380vh]">
      <div className="flex flex-col py-24 lg:sticky lg:top-0 lg:h-svh lg:justify-between lg:overflow-hidden lg:py-0 lg:pb-12 lg:pt-28">
        <div className="px-5 md:px-10">
          <Callout n="04">Process · four passes</Callout>
          <div className="relative mt-6 hidden h-4 lg:block">
            <div className="ticks absolute inset-0" />
            <div className="proc-ruler absolute inset-x-0 bottom-0 h-px origin-left bg-ember" />
          </div>
        </div>
        <div
          ref={track}
          className="mt-10 flex flex-col gap-12 px-5 md:px-10 lg:mt-0 lg:w-max lg:flex-row lg:gap-0 lg:will-change-transform"
        >
          {PROCESS.map((p, i) => (
            <article
              key={p.step}
              className="border-t border-border pt-6 lg:w-[62vw] lg:shrink-0 lg:border-l lg:border-t-0 lg:pl-10 lg:pr-24 lg:pt-0"
              data-reveal
            >
              <p className="label-mono text-muted-foreground">Pass 0{i + 1}</p>
              <h2 className="display mt-4 text-[clamp(3.5rem,12vw,13rem)]">{p.step}</h2>
              <p className="mt-6 max-w-lg text-base text-muted-foreground md:text-lg">{p.body}</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {p.out.map((o) => (
                  <li key={o} className="label-mono flex items-center gap-2 text-foreground">
                    <span className="h-1 w-1 rounded-full bg-ember" />
                    {o}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const fmt = (v: number, decimals: number) =>
  v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export function Proof() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top 35%",
        onUpdate: (s) => (progress.proofIn = s.progress),
      });
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".stat-value").forEach((el, i) => {
        const stat = STATS[i];
        if (!stat) return;
        const n = { v: 0 };
        gsap.to(n, {
          v: stat.value,
          duration: 2.2,
          ease: "power3.out",
          onUpdate: () => (el.textContent = fmt(n.v, stat.decimals)),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="proof" ref={root} className="relative px-5 py-28 md:px-10 md:py-44">
      <Callout n="05">Proof · measured, not claimed</Callout>
      <div className="mt-12 grid gap-x-10 md:grid-cols-2">
        {STATS.map((s) => (
          <div key={s.label} className="border-t border-border py-8 md:py-12" data-reveal>
            <p className="display text-[clamp(3.5rem,11vw,10.5rem)] tabular-nums">
              <span className="stat-value">{fmt(s.value, s.decimals)}</span>
              <span className="text-ember">{s.suffix}</span>
            </p>
            <p className="label-mono mt-4 text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="label-mono mt-6 text-muted-foreground">
        Illustrative figures for a fictional company.
      </p>
    </section>
  );
}

function Art({ kind }: { kind: string }) {
  const lines = [];
  if (kind === "network") {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 9; j++) {
        const x = 20 + i * 27 + (j % 2) * 13;
        const y = 20 + j * 26;
        lines.push(<circle key={`c${i}-${j}`} cx={x} cy={y} r={(i * j) % 5 === 0 ? 4 : 1.6} />);
        if ((i + j) % 3 === 0 && i < 6) {
          lines.push(<line key={`l${i}-${j}`} x1={x} y1={y} x2={x + 27 - 13} y2={y + 26} />);
        }
      }
    }
  } else if (kind === "rings") {
    for (let i = 1; i <= 11; i++) {
      lines.push(
        <circle
          key={i}
          cx={100}
          cy={130}
          r={i * 10}
          fill="none"
          strokeDasharray={i % 3 === 0 ? "2 5" : undefined}
        />,
      );
    }
  } else {
    for (let i = 0; i < 16; i++) {
      let d = "";
      for (let x = 0; x <= 200; x += 8) {
        const y = 30 + i * 14 + Math.sin(x / 26 + i * 0.5) * (4 + i * 0.9);
        d += `${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)} `;
      }
      lines.push(<path key={i} d={d} fill="none" />);
    }
  }
  return (
    <svg
      viewBox="0 0 200 260"
      preserveAspectRatio="xMidYMid slice"
      className="work-art absolute inset-0 h-[120%] w-full fill-brass stroke-brass opacity-50"
      strokeWidth="0.7"
      aria-hidden="true"
    >
      {lines}
    </svg>
  );
}

function tilt(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
  const r = e.currentTarget.getBoundingClientRect();
  gsap.to(e.currentTarget, {
    rotateY: ((e.clientX - r.left) / r.width - 0.5) * 9,
    rotateX: -((e.clientY - r.top) / r.height - 0.5) * 7,
    transformPerspective: 900,
    duration: 0.5,
    ease: "power2.out",
  });
}

export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top 35%",
        onUpdate: (s) => (progress.workIn = s.progress),
      });
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".work-art").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -14 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="work" ref={root} className="relative px-5 py-28 md:px-10 md:py-44">
      <Callout n="06">Selected work · under codename</Callout>
      <h2 className="display mt-8 max-w-5xl text-[clamp(2.5rem,7vw,7rem)]" data-reveal>
        Parts already in service.
      </h2>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {WORK.map((w, i) => (
          <article
            key={w.code}
            data-reveal
            data-cursor="View"
            onPointerMove={tilt}
            onPointerLeave={(e) =>
              gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "power3.out" })
            }
            className={cn(
              "group flex flex-col border border-border bg-card",
              i === 1 && "md:mt-16",
              i === 2 && "md:mt-32",
            )}
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-surface">
              <Art kind={w.art} />
              <p className="label-mono absolute left-4 top-4 text-foreground">{w.code}</p>
              <p className="label-mono absolute bottom-4 left-4 rounded-full bg-background px-3 py-1.5 text-ember">
                {w.result}
              </p>
            </div>
            <div className="p-5">
              <p className="label-mono text-muted-foreground">{w.sector}</p>
              <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight transition-colors group-hover:text-ember">
                {w.title}
              </h3>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => (progress.contactIn = s.progress),
      });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => (progress.contact = s.progress),
      });
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".contact-copy",
        { opacity: 0, y: 70 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: () => `top top-=${window.innerHeight * 0.45}`,
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="contact" ref={root} className="relative h-[230vh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center px-5 text-center md:px-10">
        <div className="contact-copy">
          <p className="label-mono text-foreground">
            07 · Through the bore
          </p>
          <h2 className="display mt-6 text-[clamp(3.5rem,13vw,14rem)]">Let’s build it.</h2>
          <p className="mx-auto mt-6 max-w-md text-base text-foreground md:text-lg">
            Tell us what has to hold, and what it has to hold up under. We reply within one working
            day.
          </p>
          <div className="mt-9">
            <Magnetic>
              <a
                href="mailto:hello@wrenlathe.example"
                data-cursor="Write"
                className="label-mono inline-flex items-center gap-3 rounded-full bg-foreground px-8 py-5 text-background"
              >
                hello@wrenlathe.example <span aria-hidden="true">→</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { scrollTo } = useSite();
  return (
    <footer className="relative border-t border-border bg-background px-5 pb-8 pt-16 md:px-10 md:pt-24">
      <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <LogoMark className="h-10 w-10 text-foreground" />
          <p className="mt-5 max-w-sm text-sm text-muted-foreground">
            Wrenlathe is a fictional company. This is a concept site; the clients, figures and contact
            details on it are invented.
          </p>
        </div>
        <div>
          <p className="label-mono text-muted-foreground">Sections</p>
          <ul className="mt-4 space-y-2 text-sm">
            {(["services", "process", "proof", "work"] as const).map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(id);
                  }}
                  className="capitalize transition-colors hover:text-ember"
                >
                  {id === "services" ? "Capabilities" : id}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label-mono text-muted-foreground">Workshop</p>
          <p className="mt-4 text-sm">
            hello@wrenlathe.example
            <br />
            Mon–Fri, 09:00–18:00
          </p>
        </div>
      </div>
      <p
        className="display mt-16 select-none text-[clamp(3.5rem,19.5vw,22rem)] leading-[0.8] text-foreground"
        aria-hidden="true"
      >
        Wrenlathe
      </p>
      <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-5">
        <p className="label-mono text-muted-foreground">© 2026 Wrenlathe · Fictional concept</p>
        <p className="label-mono text-muted-foreground">Machined to ±0.002</p>
      </div>
    </footer>
  );
}
