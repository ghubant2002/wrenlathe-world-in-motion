import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { pointer } from "@/lib/scene-state";
import { SceneMount } from "@/components/scene/SceneMount";
import { Cursor, Loader, Nav, ProgressRail } from "./chrome";
import { Contact, Cut, Footer, Hero, Process, Proof, Services, Work } from "./Sections";
import { SiteContext } from "./site-context";

export function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
  useEffect(() => {
    const isReduced = prefersReducedMotion();
    setReduced(isReduced);
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    void document.fonts.ready.then(() => ScrollTrigger.refresh());

    let cleanup = () => {};
    if (!isReduced) {
      const l = new Lenis({ lerp: 0.1 });
      lenis.current = l;
      l.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => l.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(tick);
        l.destroy();
        lenis.current = null;
      };
    }
    return () => {
      window.removeEventListener("pointermove", onPointer);
      cleanup();
    };
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis.current) lenis.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView();
  }, []);

  const site = useMemo(() => ({ ready, scrollTo }), [ready, scrollTo]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 44,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <SiteContext.Provider value={site}>
      <div ref={root} className="relative">
        <noscript>
          <style>{`[role="status"]{display:none}`}</style>
        </noscript>
        <Loader onDone={() => setReady(true)} />
        <div className="blueprint pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
        <SceneMount reduced={reduced} />
        <div className="vignette pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
        <Nav />
        <ProgressRail />
        <main className="relative z-10">
          <Hero />
          <Cut />
          <Services />
          <Process />
          <Proof />
          <Work />
          <Contact />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
        <div className="grain pointer-events-none fixed inset-0 z-[60]" aria-hidden="true" />
        <Cursor />
      </div>
    </SiteContext.Provider>
  );
}
