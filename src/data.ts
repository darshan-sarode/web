export type SectionId =
  | "about"
  | "projects"
  | "research"
  | "photography"
  | "motorcycles"
  | "travel"
  | "experiments"
  | "writing"
  | "recommendations"
  | "contact"
  | "chess";

export const sections: {
  id: Exclude<SectionId, "chess">;
  label: string;
  hint: string;
  x: number;
  y: number;
  color: string;
}[] = [
  { id: "about", label: "about.md", hint: "A little context", x: 22, y: 25, color: "cyan" },
  { id: "projects", label: "projects/", hint: "Things made", x: 79, y: 22, color: "blue" },
  { id: "research", label: "research.log", hint: "Questions in progress", x: 13, y: 51, color: "green" },
  { id: "photography", label: "frames/", hint: "A way of looking", x: 88, y: 48, color: "purple" },
  { id: "motorcycles", label: "machines.txt", hint: "Mechanical curiosities", x: 18, y: 78, color: "amber" },
  { id: "travel", label: "field-notes/", hint: "Places and passages", x: 80, y: 77, color: "blue" },
  { id: "experiments", label: "lab/", hint: "Unfinished by design", x: 39, y: 91, color: "green" },
  { id: "writing", label: "observations.md", hint: "Ideas, still forming", x: 64, y: 10, color: "purple" },
  { id: "recommendations", label: "recommendations/", hint: "Things worth a click", x: 81, y: 91, color: "cyan" },
  { id: "contact", label: "contact.link", hint: "Find a way through", x: 46, y: 8, color: "cyan" },
];

export const projects = [
  {
    name: "Human–Wildlife Conflict Early-Warning System",
    description: "Developing an AI-enabled camera and sensor network for human–wildlife conflict mitigation in a 25 km² Pench watershed surrounded by 39 villages and about 80,000 residents. The system combines long-range wireless links, solar-powered remote infrastructure, and community alerts.",
    year: "2025 — Present",
    tags: ["Pench", "GIS", "monitoring"],
    references: [{ label: "Pench Tiger Reserve", url: "https://penchtigerreserve.maharashtra.gov.in/" }],
    url: "",
  },
  {
    name: "Artificial Ice Reservoir Automation",
    description: "Built ESP32-based sensor and control systems, weather monitoring, and remote communications to improve ice formation and winter reliability. Automation has reached six Ladakh sites and one Chile site; the six Ladakh sites have conserved over 18 million litres of water.",
    year: "2023 — 2025",
    tags: ["water", "automation", "fieldwork"],
    references: [
      { label: "The Ice Stupa Project", url: "https://www.rolex.org/environment/the-ice-stupas-that-could-water-the-himalaya" },
      { label: "HIAL", url: "https://hial.edu.in/" },
    ],
    url: "",
  },
  {
    name: "Changthang Pastoral Landscape Research",
    description: "Fieldwork with pastoralist communities in Kharnak and Samad examines how seasonal mobility relates to water, grazing, cultural landscapes, and environmental conditions. Methods include participatory route mapping, GPS tracks, and GIS.",
    year: "2026 — Present",
    tags: ["REBO Collective", "GIS", "fieldwork"],
    references: [],
    url: "",
  },
  {
    name: "Churpon Water Governance Study",
    description: "Proposed comparative research into how customary Churpon institutions adapt to state water infrastructure, market pressures, and decentralized technologies—and how locally accountable systems can strengthen equitable water security.",
    year: "Proposed research",
    tags: ["Churpon", "water security", "STS"],
    references: [],
    url: "",
  },
  {
    name: "SONAR Fish Population Feasibility Study",
    description: "Investigating seasonal fish-population monitoring at Totladoh and Navegaon Khairi reservoirs using a SONAR-equipped unmanned surface vehicle, with preliminary surveys assessing feasibility.",
    year: "Feasibility study",
    tags: ["SONAR", "USV", "Pench"],
    references: [],
    url: "",
  },
  {
    name: "Hydroponic Greenhouse Automation",
    description: "Designed and deployed water circulation, drainage, and ventilation automation for a greenhouse in Stok, Ladakh, with a dashboard for live environmental monitoring and manual control.",
    year: "Stok, Ladakh",
    tags: ["automation", "sensors", "agriculture"],
    references: [],
    url: "",
  },
  {
    name: "Li-Fi & Remote Mountain Connectivity",
    description: "Field-tested visible, infrared, and ultraviolet Li-Fi communications, including a 1 Gbps capacity link at SECMOL, and explored solar-heated battery enclosures and mountain-top relay infrastructure.",
    year: "Field research",
    tags: ["Li-Fi", "connectivity", "HIAL"],
    references: [],
    url: "",
  },
  {
    name: "Observatory Operations Automation",
    description: "Supported space-situational-awareness operations through optical observation workflows and automation for telescope control, task scheduling, pointing, tracking, and data acquisition.",
    year: "2025 — 2026",
    tags: ["observatory", "automation", "SSA"],
    references: [],
    url: "",
  },
];

export const machines = [
  {
    name: "Bajaj Pulsar NS200 BS4",
    period: "2019 — 2026",
    note: "First motorcycle",
    description: "My first motorcycle. The machine that introduced me to riding, long distances, mechanical curiosity, and the freedom of having nowhere particular to be.",
  },
  {
    name: "KTM Duke 390 — Gen 1 BS3",
    period: "2024 — Present",
    note: "",
    description: "Raw, compact, unapologetic. A machine that makes every ride feel like an invitation to push a little further.",
  },
  {
    name: "Maruti Suzuki Gypsy King — Euro 2",
    period: "2025 — Present",
    note: "",
    description: "Built for the places where the asphalt ends and the map becomes less certain. A machine for rough terrain, remote landscapes, and getting somewhere the conventional way of travelling cannot.",
  },
];

export const machineAlbum = [
  { type: "image", src: "./machines/ktm-mountain.jpeg", alt: "KTM motorcycle parked beneath a mountain range." },
  { type: "image", src: "./machines/mountain-ride.jpeg", alt: "Motorcyclist riding along a winding mountain highway." },
  { type: "image", src: "./machines/pulsar-ride.jpeg", alt: "Rider on a yellow motorcycle beside a mountain river." },
  { type: "image", src: "./machines/night-ride.jpeg", alt: "Motorcycle under a star-filled night sky." },
  { type: "image", src: "./machines/pulsar-autumn.jpeg", alt: "Yellow motorcycle on a mountain trail in autumn." },
  { type: "video", src: "./machines/ride-clip-01.mp4", label: "Mountain riding video" },
  { type: "image", src: "./machines/gypsy-road.jpeg", alt: "White Gypsy on a mountain road at sunset." },
  { type: "video", src: "./machines/ride-clip-02.mp4", label: "Off-road driving video" },
  { type: "image", src: "./machines/gypsy-camp.jpeg", alt: "White Gypsy parked at a high-altitude campsite." },
] as const;

export const researchQuestion = "How is Ladakh’s customary Churpon system adapting to state institutions and emerging water technologies, and how can socio-technical systems strengthen equitable, community-led water governance?";

export const researchAgenda = [
  {
    title: "Hybrid institutional authority",
    description: "Examine how Jal Jeevan Mission and Flood and Irrigation Department projects shape Churpon authority, chuu-tsir rotations, and local conflict resolution.",
  },
  {
    title: "Socio-technical mediation",
    description: "Trace how artificial ice reservoirs, sensor networks, dashboards, and private borewells complement, bypass, or disrupt customary knowledge and water infrastructure.",
  },
  {
    title: "Environmental justice",
    description: "Understand how changing sources and uneven infrastructure access redistribute seasonal water security, agricultural risk, and maintenance work across households.",
  },
  {
    title: "Co-designed decision support",
    description: "Explore how participatory mapping and accessible monitoring tools can support transparency and adaptive planning with Churpons and village assemblies (Yulpa), without reducing community autonomy.",
  },
];

export const researchApproach = {
  caseStudy: "Compare watersheds across Ladakh, from groundwater-stressed peri-urban settlements to spring- and glacier-fed villages managed through the Churpon system.",
  methods: "Combine interviews with Churpons, villagers, farmers, and government engineers; observations across Dolchu, Sragchu, and Nonchu irrigation cycles; policy analysis; and GIS mapping of canals, borewells, and seasonal water deficits.",
  development: "Building on engineering, automation, and GIS experience, this study develops further grounding in political ecology, environmental justice, science and technology studies, and common-pool resource governance.",
};

export const observations = [
  {
    title: "Water is movement",
    description: "In Ladakh, water is understood through its seasonal rhythms, springs and glaciers, and the land it sustains—not only through measures of abundance or scarcity.",
  },
  {
    title: "The path to a household is not simple",
    description: "Steep terrain, hydrology, ecology, and local institutions shape how water moves and is distributed between its source and the people who depend on it.",
  },
  {
    title: "Climate change is already lived",
    description: "Unpredictable snowfall, shifting snowmelt, and compressed farming seasons are immediate realities. Leh’s 2025–26 winter saw a reported mean temperature of −2.3°C and a 72% snowfall deficit.",
  },
  {
    title: "Infrastructure is social",
    description: "Upstream–downstream conflicts in Phyang and Phey, and the relocation of an Ice Stupa source above a Jal Jeevan Mission source in Mulbekh, showed how water access also reflects claims, institutions, and local power.",
  },
  {
    title: "Telemetry is never neutral",
    description: "Across both water management and wildlife-conflict monitoring, who controls data, how alerts lead to action, and whether infrastructure supports resident communities matter as much as technical performance.",
  },
];

export const fieldNotes = [
  {
    place: "Phyang & Phey",
    title: "Upstream and downstream",
    description: "Water-distribution conflicts made visible how access depends on competing claims, institutional arrangements, and local power—not only on physical supply.",
  },
  {
    place: "Mulbekh",
    title: "Moving a source",
    description: "The Ice Stupa water source had to be relocated above the Jal Jeevan Mission source, revealing how new infrastructure can reshape the practical choices available to a project.",
  },
  {
    place: "Changthang",
    title: "Mapping seasonal movement",
    description: "Participatory mapping with pastoral communities in Kharnak and Samad follows how seasonal routes relate to water, grazing, cultural landscapes, and environmental conditions.",
  },
  {
    place: "Across Ladakh",
    title: "A living water system",
    description: "Rotational irrigation (chuu-tsir), canals (mayur and yura), and ponds (zing) are maintained through the Churpon system and village cooperation.",
  },
];

export type Recommendation = {
  title: string;
  url: string;
  description: string;
  kind: "video" | "website" | "read" | "other";
};

export const recommendations: Recommendation[] = [];

export const photographs = [
  {
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=82",
    alt: "Snow-covered mountain peaks beneath a clear sky",
    caption: "High ground, changing light",
  },
  {
    src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=82",
    alt: "A quiet mountain landscape in the distance",
    caption: "On the way somewhere",
  },
  {
    src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=82",
    alt: "A mountain under a night sky",
    caption: "After the sun goes",
  },
];

export const externalLinks = {
  github: "https://github.com/darshan-sarode",
  linkedin: "https://www.linkedin.com/in/darshansarode/",
  instagram: "https://www.instagram.com/darsh2o/",
  email: "mailto:darshan.sarode@proton.me",
  cv: "https://drive.proton.me/urls/VZT03E9YJ4#4GP2a4gjv6a6",
  calendar: "https://calendar.app.google/A9K6T72WzJ4h49gW8",
  chess: "https://www.chess.com/member/darshxx_2",
  chessChallenge: "https://www.chess.com/play/online/new?opponent=darshxx_2",
};

export const chessProfileUrl = externalLinks.chess;
export const chessChallengeUrl = externalLinks.chessChallenge;
