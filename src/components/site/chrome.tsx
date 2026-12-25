import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { CHAPTERS } from "./content";
import { useSite } from "./site-context";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none">
      <path
        className="logo-hex"
        d="M32 6 54.5 19v26L32 58 9.5 45V19Z"
        stroke="var(--color-ember)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        pathLength={1}
      />
      <circle
        className="logo-bore"
        cx="32"
        cy="32"
        r="10"
        stroke="currentColor"
        strokeWidth="3.5"
        pathLength={1}
      />
    </svg>
  );
}

/** Pulls its child slightly toward the pointer. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      className={cn("inline-block", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || prefersReducedMotion()) return;
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.3,
          y: (e.clientY - r.top - r.height / 2) * 0.3,
          duration: 0.5,
          ease: "power3.out",
        });
      }}
      onPointerLeave={() => {
        if (ref.current) {
          gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" });
        }
      }}
    >
      {children}
    </span>
  );
}

export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const n = { v: 0 };
      const tl = gsap.timeline({ onComplete: () => setGone(true) });
      tl.set(".logo-hex, .logo-bore", { strokeDasharray: 1, strokeDashoffset: 1 })
        .to(".logo-hex", { strokeDashoffset: 0, duration: reduced ? 0.2 : 1.3, ease: "power2.inOut" }, 0)
        .to(".logo-bore", { strokeDashoffset: 0, duration: reduced ? 0.2 : 0.9, ease: "power2.inOut" }, reduced ? 0 : 0.5)
        .to(
          n,
          {
            v: 100,
            duration: reduced ? 0.2 : 1.7,
            ease: "power2.inOut",
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0");
            },
          },
          0,
        )
        .add(onDone, ">+0.15")
        .to(root.current, { yPercent: -100, duration: reduced ? 0.3 : 1, ease: "expo.inOut" }, "<");
    },
    { scope: root },
  );

  if (gone) return null;
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-background p-6 md:p-10"
      role="status"
      aria-label="Loading"
    >
      <span className="label-mono text-muted-foreground">Wrenlathe / spindle start</span>
      <LogoMark className="mx-auto h-24 w-24 text-foreground md:h-32 md:w-32" />
      <div className="flex items-end justify-between">
        <span ref={count} className="display text-7xl tabular-nums md:text-9xl">
          000
        </span>
        <span className="label-mono text-muted-foreground">RPM 2400</span>
      </div>
    </div>
  );
}

const MENU = CHAPTERS.slice(2);

export function Nav() {
  const { scrollTo } = useSite();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = false;
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const next = self.direction === 1 && self.scroll() > 240;
        if (next !== last) {
          last = next;
          setHidden(next);
        }
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(id);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 transition-transform duration-500 md:px-10 md:py-6",
          hidden && !open && "-translate-y-full",
        )}
      >
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            go("hero");
          }}
          className="flex items-center gap-3"
          data-cursor="Top"
        >
          <LogoMark className="h-7 w-7 text-foreground" />
          <span className="font-display text-lg font-semibold tracking-tight">Wrenlathe</span>
        </a>
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              go("contact");
            }}
            className="label-mono hidden rounded-full border border-border px-4 py-2.5 text-foreground transition-colors hover:border-ember hover:text-ember md:inline-block"
          >
            Start a project
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="label-mono flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-background"
          >
            <span
              className={cn("h-1.5 w-1.5 rounded-full bg-ember transition-transform", open && "scale-150")}
            />
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <nav
        id="site-menu"
        aria-label="Main"
        aria-hidden={!open}
        data-lenis-prevent
        className={cn(
          "site-menu fixed inset-0 z-40 grid grid-rows-[minmax(0,1fr)_auto] gap-5 bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-24 transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] md:px-10 md:pt-28 md:pb-8",
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]",
        )}
      >
        <div className="menu-body">
          <div className="menu-intro" aria-hidden="true">
            <span className="label-mono text-ember">Wrenlathe / Explore</span>
            <p className="display menu-statement">Built to<br />hold up.</p>
            <p className="max-w-64 text-sm leading-relaxed text-muted-foreground">Precision engineering for systems that matter. From the first drawing to production.</p>
            <div className="mt-8 flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-ember" /><span className="label-mono text-muted-foreground">Cloud · AI · Security · Product</span></div>
          </div>
        <ul className="menu-links min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain">
          {MENU.map((c, i) => (
            <li key={c.id} className="shrink-0 border-t border-border">
              <a
                href={`#${c.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  go(c.id);
                }}
                className="menu-link group grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 md:gap-5"
              >
                <span className="label-mono text-muted-foreground">0{i + 2}</span>
                <span className="display menu-title transition-[color,transform] duration-300 group-hover:translate-x-2 group-hover:text-ember group-focus-visible:text-ember">
                  {c.label}
                </span>
                <span aria-hidden="true" className="menu-arrow text-muted-foreground transition-[color,transform] duration-300 group-hover:-rotate-45 group-hover:text-ember">↗</span>
              </a>
            </li>
          ))}
        </ul>
        </div>
        <div className="menu-footer label-mono flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-4 text-muted-foreground">
          <span>hello@wrenlathe.example</span>
          <span>Fictional concept site</span>
        </div>
      </nav>
    </>
  );
}

export function ProgressRail() {
  const { scrollTo } = useSite();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const triggers = CHAPTERS.map((c, i) =>
      ScrollTrigger.create({
        trigger: `#${c.id}`,
        start: "top center",
        end: "bottom center",
        onToggle: (self) => {
          if (self.isActive) setActive(i);
        },
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <div className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex">
      {CHAPTERS.map((c, i) => (
        <button
          key={c.id}
          type="button"
          onClick={() => scrollTo(c.id)}
          aria-label={`Go to ${c.label}`}
          aria-current={i === active ? "step" : undefined}
          className="group flex items-center gap-3"
        >
          <span
            className={cn(
              "label-mono transition-opacity duration-300",
              "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
              i === active ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {c.label}
          </span>
          <span
            className={cn(
              "h-px transition-all duration-500",
              i === active ? "w-8 bg-ember" : "w-3 bg-muted-foreground",
            )}
          />
        </button>
      ))}
    </div>
  );
}

/** A ring that trails the pointer and labels interactive things. Mouse only. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      el.style.opacity = "1";
      x(e.clientX);
      y(e.clientY);
      const target = e.target instanceof Element ? e.target.closest("[data-cursor]") : null;
      const text = target?.getAttribute("data-cursor") ?? "";
      el.dataset["active"] = text ? "true" : "false";
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="group pointer-events-none fixed left-0 top-0 z-[90] opacity-0"
      data-active="false"
    >
      <div className="flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ember transition-all duration-300 group-data-[active=true]:h-20 group-data-[active=true]:w-20 group-data-[active=true]:bg-ember">
        <span ref={label} className="label-mono text-[0.6rem] text-primary-foreground" />
      </div>
    </div>
  );
}
