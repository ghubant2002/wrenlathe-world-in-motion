import { createFileRoute } from "@tanstack/react-router";
import { Experience } from "@/components/site/Experience";

const TITLE = "Wrenlathe — Software, machined to tolerance";
const DESCRIPTION =
  "Wrenlathe is a fictional engineering firm for cloud platforms, applied AI, security and product engineering. An immersive, scroll-driven concept site.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Experience,
});
