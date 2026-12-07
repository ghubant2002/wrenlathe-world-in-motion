<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Scroll state is a plain mutable object in `src/lib/scene-state.ts`; ScrollTriggers write it, the single `useFrame` in `src/components/scene/Scene.tsx` reads it via `derivePose`. Why: no React re-renders per frame.
- New 3D choreography goes into `derivePose` as a blend in page order, not as tweens on three.js objects. Why: the pose must be identical for a scroll position in both directions.
- The 3D scene is imported only through `SceneMount` (lazy, after mount). Why: `/` is server-rendered and three.js must not load on the server.
- Sections that hold while scrolling use a tall section with a CSS `sticky` child, never ScrollTrigger `pin`. Why: pins shift trigger positions of later sections.
- Import gsap, ScrollTrigger and useGSAP from `@/lib/gsap`. Why: plugins are registered once, browser-only.
- Part shape lives in `src/lib/part-profile.ts` (no three.js). Why: shared by the 3D mesh, the tool path and the no-WebGL drawing.
- No post-processing passes; glow is additive sprites. Why: frame-rate budget on phones.
