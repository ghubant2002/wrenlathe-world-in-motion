# Wrenlathe — an immersive site for a fictional IT firm

## The company

**Wrenlathe** — "Software, machined to tolerance."
A fictional engineering firm that builds cloud platforms, AI systems, security and digital products for companies that cannot afford downtime.

Name check: web searches for "Wrenlathe" returned no company, product, domain or registry listing (the only hits were unrelated fantasy-wiki pages). Names rejected during the check because real companies use them: Orvanthe, Velquora, Thessaloom (too close to Tensaloom), Halcynth (too close to Halcyn/Halcyon). A web search cannot prove a name is absent from every national company registry, so the footer will carry a "fictional company, concept site" line.

## Creative direction

The name leads the concept: a lathe turns raw stock into a precise part. The whole site is one continuous cut.

- Look: precision-workshop, not sci-fi. Deep graphite background, brushed steel and warm brass, one hot "cutting spark" accent in ember orange. No neon, no purple gradients.
- Type: a large, tight editorial grotesque for headlines (Space Grotesk-class display at very large sizes), a mono face for technical labels, tolerances and counters (e.g. "±0.002", "99.995%").
- Detail: thin measurement ticks, blueprint grid lines, section numbers like drawing callouts, a fine film grain over everything.
- Motion: slow, weighted, mechanical. Things rotate, slide on rails and lock into place rather than bounce.

## The experience, top to bottom

One 3D scene stays fixed behind the page for the entire scroll. A single metal object lives in it and changes with each chapter, so scrolling feels like directing a film rather than moving down a page.

```text
 scroll
   |   00  Loader      counter 000 -> 100, logo mark draws itself
   |   01  Hero        rough metal billet spinning slowly, sparks drifting,
   |                   headline revealed line by line
   |   02  The cut     billet is turned into a precise machined form as you
   |                   scroll; shavings peel away; manifesto text scrubs in
   |                   word by word
   |   03  Services    the part splits into four rings that slide apart on an
   |                   axis; each ring = one service, pinned section, camera
   |                   moves ring to ring
   |   04  Process     horizontal scroll track: Measure / Model / Machine /
   |                   Maintain, with a ruler that advances along the top
   |   05  Proof       large animated numbers (uptime, deploys/day, latency),
   |                   the rings re-assemble behind them
   |   06  Work        three fictional case studies as tall cards with
   |                   parallax imagery and hover tilt
   |   07  Contact     camera pushes through the centre of the part into a
   |                   warm glow; oversized "Let's build it." and a CTA
   v   08  Footer      giant wordmark, links, "fictional concept" note
```

Supporting touches:
- Smooth inertia scrolling across the page.
- A custom cursor that grows and labels itself over interactive things; magnetic buttons.
- The 3D object leans gently toward the pointer.
- A slim progress rail on the right showing the current chapter.
- A minimal top bar that hides on scroll down and returns on scroll up, with a full-screen menu.

## Content (all invented)

- Services: Cloud & Platform Engineering, Applied AI & Data, Security & Resilience, Product Engineering.
- Case studies: three made-up clients with made-up results, clearly fictional names that I will also search before using.
- Stats, quotes and team details are placeholders written to sound plausible.

## Responsiveness and speed

- Phones get a lighter version of the 3D scene (fewer particles, lower resolution, no post effects) and the horizontal Process section becomes a vertical stack.
- People who have "reduce motion" switched on get a still scene and simple fades.
- If a device cannot run 3D at all, a static rendered image of the part is shown instead.
- The 3D scene loads after the first text is visible, so the page never opens blank.

## Build order

1. Design foundation: colours, type, grain, grid, buttons, cursor.
2. Page skeleton with all eight chapters and real copy, readable without 3D.
3. Smooth scrolling and text/scroll animations.
4. The 3D scene: billet, machined part, rings, sparks, lighting.
5. Tie the scene to scroll, chapter by chapter.
6. Loader, menu, progress rail, magnetic and hover details.
7. Phone and reduced-motion versions, then performance pass.
8. Check in the browser at desktop and phone sizes; page title, description and share details.

## Technical details

- Stack: existing TanStack Start + React 19 + Tailwind v4. Add `three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `@react-three/postprocessing`, `gsap` (with ScrollTrigger and `@gsap/react`), `lenis`.
- Route: `/` stays server-rendered for text and SEO; the `<Canvas>` is a client-only, lazily loaded component mounted behind the content (fixed, `pointer-events: none`), so no `window` access on the server.
- Geometry is procedural, no downloaded models: `LatheGeometry` built from a profile curve for the part; morph between billet and finished profile via a custom shader uniform driven by scroll; rings are segments of the same profile. Sparks/shavings are a single instanced mesh.
- Lighting: local `<Environment>` with `Lightformer`s (no remote HDR), anisotropic brushed-metal `MeshPhysicalMaterial` with a generated canvas texture for the brushing; subtle bloom + vignette + noise on desktop only.
- Scroll: Lenis drives `ScrollTrigger.update`; one master GSAP timeline writes to a plain mutable object (progress, chapter, ring spread, camera pose) that `useFrame` reads. No React state per frame.
- Text animation: own line/word splitter (GSAP SplitText is avoided to keep it dependency-light), scrubbed and triggered timelines, all created inside `useGSAP` for cleanup.
- Performance budget: under ~60 draw calls and ~80K triangles, `dpr` capped at 1.5 (1 on phones), `frameloop="demand"` when the tab or canvas is out of view, adaptive quality step-down if frame time rises.
- Tokens: all colours as oklch semantic tokens in `src/styles.css`; fonts loaded via `<link>` in the root head.
- Verification: screenshots at several scroll positions on desktop and phone viewports. Real-GPU frame rate cannot be measured in the sandbox, so 60fps will be stated as designed-for, not measured.

## Optional ideas

- A working enquiry form that saves messages (needs Lovable Cloud).
- Separate pages for each case study.
- Ambient sound with a mute toggle.
- Light theme variant ("daylight workshop").
