export const CHAPTERS = [
  { id: "hero", label: "Stock" },
  { id: "cut", label: "The cut" },
  { id: "services", label: "Capabilities" },
  { id: "process", label: "Process" },
  { id: "proof", label: "Proof" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;

export const MANIFESTO =
  "Most software is cast: poured fast, close enough, full of voids nobody sees until it carries load. We turn ours. One pass at a time, measured against the drawing, until all that is left is the part that holds.";

export const SERVICES = [
  {
    code: "WL-C",
    title: "Cloud & Platform Engineering",
    body: "Paved roads for your engineers: landing zones, golden paths and release pipelines that make the right way the fast way.",
    points: ["Multi-region foundations", "Internal developer platforms", "Cost and capacity engineering"],
    spec: "RTO < 4 min",
  },
  {
    code: "WL-A",
    title: "Applied AI & Data",
    body: "Models that earn their place in production. We build the data plumbing, the evaluation harness and the guardrails before the demo.",
    points: ["Retrieval and agent systems", "Evaluation and observability", "Lakehouse and streaming"],
    spec: "Eval coverage 94%",
  },
  {
    code: "WL-S",
    title: "Security & Resilience",
    body: "Security designed in as a tolerance, not bolted on as a finish. Zero-trust networks, hardened supply chains and rehearsed failure.",
    points: ["Zero-trust architecture", "Threat modelling and red teaming", "Chaos and recovery drills"],
    spec: "MTTD 6 min",
  },
  {
    code: "WL-P",
    title: "Product Engineering",
    body: "Small senior teams that take a product from sketch to scale, and leave behind code your own people are glad to inherit.",
    points: ["Web and native apps", "Design systems", "Legacy modernisation"],
    spec: "Lead time 41 min",
  },
] as const;

export const PROCESS = [
  {
    step: "Measure",
    body: "Two weeks inside your systems and your teams. We map load paths, failure modes and the real constraints, then write the drawing everyone signs.",
    out: ["System survey", "Risk register", "Signed tolerances"],
  },
  {
    step: "Model",
    body: "We prove the hard parts first. Thin, working slices through the riskiest seams, tested against production-shaped traffic.",
    out: ["Reference architecture", "Load and failure models", "Cut plan"],
  },
  {
    step: "Machine",
    body: "Short passes, each one shippable. Every change is measured against the drawing by automated gauges before it reaches a customer.",
    out: ["Weekly releases", "Automated gauges", "Open build log"],
  },
  {
    step: "Maintain",
    body: "We stay on the tool. Runbooks, on-call and a standing budget for wear, so the system is better in year three than on day one.",
    out: ["24/7 operations", "Quarterly re-measure", "Handover on your terms"],
  },
] as const;

export const STATS = [
  { value: 99.995, decimals: 3, suffix: "%", label: "Platform uptime, trailing 24 months" },
  { value: 1400, decimals: 0, suffix: "", label: "Production deploys per day" },
  { value: 38, decimals: 0, suffix: "ms", label: "p95 latency across client APIs" },
  { value: 0, decimals: 0, suffix: "", label: "Sev-1 incidents in 26 months" },
] as const;

export const WORK = [
  {
    code: "Project Tidewater",
    sector: "Freight network, 14 countries",
    title: "214 services, one paved road.",
    result: "Lead time 9 days → 41 min",
    art: "network",
  },
  {
    code: "Project Ashgrove",
    sector: "Retail bank",
    title: "A fraud model that explains itself.",
    result: "False declines −63%",
    art: "rings",
  },
  {
    code: "Project Kestrel",
    sector: "Grid operator",
    title: "Zero-trust for 11,000 field devices.",
    result: "0 critical audit findings",
    art: "wave",
  },
] as const;
