import { unsplash as U, IMAGES } from "./catalog";

/**
 * Zarifa's engineering & innovation ecosystem, taken from Zarifa's own draft site.
 * Only statements Zarifa supplied are used. Results, figures, testimonials and named
 * partners beyond Key Initiative are deliberately left for Zarifa to supply.
 */

export const COMPANY = {
  positioning: "A private Kenyan agricultural innovation and engineering company.",
  summary:
    "Zarifa develops technologies, engineers agricultural systems, conducts applied research and delivers commercial solutions for farmers, agribusinesses, investors and institutions across Africa. It also runs the Zarifa Agri Marketplace, which connects buyers and sellers of agricultural products across Kenya.",
  vision: "To be one of Africa's leading agricultural innovation, engineering and technology companies.",
  mission:
    "To design, engineer and deliver climate-smart agricultural technologies and commercial farming systems that make African food production productive, profitable and resilient.",
  values: [
    ["Innovation", "Bold science, practical technology, elegant design."],
    ["Engineering", "Systems specified, built and commissioned properly."],
    ["Integrity", "Transparent, accountable, professionally Kenyan."],
    ["Sustainability", "Climate-smart by design, not as an afterthought."],
    ["Excellence", "African quality that competes globally."],
  ] as const,
  pillars: [
    ["Innovation philosophy", "Technology is only useful when it works on a real farm, in real conditions, at a cost the operator can carry. Every Zarifa system is designed, prototyped and field-tested against that standard."],
    ["Engineering excellence", "Structural, mechanical, water and energy engineering are handled in-house — from design and sizing through fabrication, installation, commissioning and maintenance."],
    ["Research & technology development", "Applied research and technology trials underpin the product range, from Azolla production systems to precision agriculture and controlled-environment cultivation."],
    ["Commercial services", "Farm design, system supply and installation, agribusiness consultancy, training, monitoring and evaluation, and ongoing technical support for commercial clients."],
    ["Strategic partnerships", "Zarifa works with government, universities, research institutions, technology providers, financial and development partners, and implementation partners such as Key Initiative."],
    ["Future roadmap", "Expansion of precision agriculture, drone crop analysis and renewable-energy-integrated farm systems across African markets."],
  ] as const,
  identity: [
    "An agricultural innovation and engineering company",
    "An agritech and climate-smart agriculture company",
    "A research and technology development company",
    "A commercial solutions provider for farms, agribusinesses and institutions",
    "An agricultural marketplace connecting buyers and sellers across Kenya",
  ],
  standard: {
    title: "Engineering agricultural systems that are productive, profitable and resilient.",
    body: "From precision irrigation and controlled-environment cultivation to renewable-energy integration and Azolla production systems, Zarifa designs, builds and supports technology that works under real African farming conditions.",
    points: [
      ["Climate Smart Agriculture", "Regenerative systems that protect soil, water and yield."],
      ["Precision Agriculture", "Sensors, automation and farm data for informed decisions."],
      ["Agribusiness Consultancy", "Farm design, feasibility and commercial advisory."],
      ["Renewable Energy", "Solar and biogas that make farms energy-independent."],
    ] as const,
  },
};

export const DISCIPLINES = [
  "Climate Smart Agriculture",
  "Hydroponics",
  "Greenhouses",
  "Azolla Technology",
  "Solar Irrigation",
  "Livestock Systems",
  "Agribusiness",
  "Community Development",
  "Research & Innovation",
  "Contract Farming",
  "Aggregation",
  "Agricultural Marketplace",
];

export type Solution = {
  slug: string;
  title: string;
  short: string;
  intro: string;
  offerings: string[];
  image: string;
  catalogue: string[]; // catalogue item slugs
};

export const SOLUTIONS: Solution[] = [
  {
    slug: "climate-smart-agriculture",
    title: "Climate Smart Agriculture",
    short: "Regenerative practices and climate-resilient farming systems.",
    intro: "Regenerative practices, drought-tolerant crops and farming systems that protect soil, water and yield as the climate changes.",
    offerings: ["Drought-tolerant crop varieties", "Mulching and soil-moisture conservation", "Regenerative soil-health practices", "Agroforestry and tree nurseries", "Farmer capacity building"],
    image: "/instagram/DcbwWuLEfUi.jpg",
    catalogue: ["organic-fertilizers", "training-packages", "consultancy"],
  },
  {
    slug: "smart-farm-systems",
    title: "Smart Farm Systems",
    short: "Integrated farm design, automation and smart monitoring.",
    intro: "Automation, monitoring and integrated farm design for modern producers who want decisions based on farm data.",
    offerings: ["Integrated farm layout and design", "Sensors and smart monitoring", "Irrigation and dosing automation", "Precision agriculture", "Farm data for decision-making"],
    image: U("1581092335878-2d9ff86ca2bf", 1400),
    catalogue: ["engineering-services", "irrigation-systems", "consultancy"],
  },
  {
    slug: "agribusiness-solutions",
    title: "Agribusiness Solutions",
    short: "Business planning, market linkages and value chains.",
    intro: "Investment-grade planning before capital is committed, and links to buyers once the farm is producing — including through the Zarifa Agri Marketplace.",
    offerings: ["Feasibility studies and business plans", "Technology selection", "Market linkages and value chains", "Monitoring and evaluation", "Commercial advisory"],
    image: IMAGES.market,
    catalogue: ["consultancy", "training-packages"],
  },
  {
    slug: "hydroponics",
    title: "Hydroponics",
    short: "Commercial soil-less systems, training and consultancy.",
    intro: "Soil-less commercial production systems that deliver consistent yields with a fraction of the water used by conventional farming.",
    offerings: ["NFT and substrate systems", "Nutrient dosing set-up", "Commissioning and training", "Fodder hydroponics", "Ongoing technical support"],
    image: U("1772075529477-326466ae250d", 1400),
    catalogue: ["hydroponic-systems", "training-packages"],
  },
  {
    slug: "greenhouses",
    title: "Greenhouses",
    short: "Design, construction, management and maintenance.",
    intro: "Protected cultivation with controlled climate and lower pest pressure: structural design, cladding, ventilation and integrated irrigation.",
    offerings: ["Structural design and galvanised frames", "UV-treated covers", "Ventilation and climate control", "Integrated drip irrigation", "Management and maintenance"],
    image: U("1524486361537-8ad15938e1a3", 1400),
    catalogue: ["greenhouse-kits", "irrigation-systems"],
  },
  {
    slug: "azolla-technology",
    title: "Azolla Technology",
    short: "Production, livestock feed and organic fertilizer.",
    intro: "Azolla is a fast-growing aquatic fern that produces low-cost, high-protein livestock feed and organic fertilizer on the farm itself.",
    offerings: ["Lined production ponds", "Starter culture supply", "Harvesting and feeding protocols", "Livestock feed integration", "Organic fertilizer use"],
    image: "/instagram/DY16Bs-jQRD.jpg",
    catalogue: ["azolla-starter-culture", "training-packages"],
  },
  {
    slug: "livestock-systems",
    title: "Livestock Systems",
    short: "Dairy, goats, poultry, rabbits and aquaculture.",
    intro: "Commercial livestock units engineered around housing, feeding and fodder conservation for year-round productivity.",
    offerings: ["Dairy sheds and parlour layout", "Commercial goat housing", "Poultry and rabbit units", "Aquaculture", "Fodder conservation and silage"],
    image: U("1692210718347-56bcd98c40e1", 1400),
    catalogue: ["commercial-dairy-systems", "commercial-goat-systems", "azolla-starter-culture"],
  },
  {
    slug: "renewable-energy",
    title: "Renewable Energy",
    short: "Solar, biogas and rural electrification systems.",
    intro: "Solar irrigation, biogas and off-grid systems that make farms energy-independent and resilient.",
    offerings: ["Solar water pumping", "Biogas systems", "Off-grid power for farms", "Rural electrification", "Energy system sizing"],
    image: U("1629726797843-618688139f5a", 1400),
    catalogue: ["irrigation-systems", "engineering-services"],
  },
  {
    slug: "irrigation-systems",
    title: "Irrigation Systems",
    short: "Drip, solar, sprinklers, boreholes and storage.",
    intro: "Precise, efficient water delivery matched to crop demand — from source and storage to the root zone.",
    offerings: ["Drip irrigation", "Sprinkler systems", "Solar-powered pumping", "Boreholes and water storage", "Hydraulic design and sizing"],
    image: "/instagram/DUZ0y94DEL9.jpg",
    catalogue: ["irrigation-systems", "engineering-services"],
  },
  {
    slug: "contract-farming-aggregation",
    title: "Contract Farming & Aggregation",
    short: "Organising fragmented farms into predictable supply.",
    intro: "Zarifa organises fragmented farms into predictable supply: contract farming, aggregation and market access, run on data, systems and control.",
    offerings: ["Contract farming arrangements", "Produce aggregation", "Market access and buyer linkages", "Farm data and monitoring", "Quality grading and supply planning"],
    image: "/instagram/DUXSB6_DBQ3.jpg",
    catalogue: ["consultancy", "irrigation-systems", "training-packages"],
  },
];

export const FLAGSHIP = {
  slug: "muranga-climate-smart-agriculture",
  title: "Murang'a Climate Smart Agriculture Initiative",
  partner: "Key Initiative",
  county: "Murang'a",
  summary:
    "Implemented through a strategic partnership between Zarifa and Key Initiative to demonstrate scalable climate-smart agricultural technologies, Azolla production systems, sustainable livestock feeding, and farmer capacity development.",
  overview:
    "The initiative combined on-farm demonstration units with structured farmer training, so participating households could see each technology working under local conditions before adopting it. Zarifa provided the engineering design, technology set-up and technical training; Key Initiative led community mobilisation and on-the-ground implementation.",
  objectives: [
    "Demonstrate scalable climate-smart agricultural technologies under real farm conditions.",
    "Establish Azolla production systems as a low-cost, high-protein livestock feed source.",
    "Introduce sustainable livestock feeding and fodder conservation practices.",
    "Build farmer capacity through structured, practical training.",
  ],
  technologies: [
    ["Azolla Production Systems", "Lined production ponds, starter culture management and harvesting protocols."],
    ["Fodder Conservation", "Chopping, ensiling and bagging systems for year-round livestock feed."],
    ["Climate Smart Cropping", "Drought-tolerant varieties, mulching and soil-moisture conservation."],
    ["Tree & Seedling Nurseries", "Shade-net nurseries for fruit and agroforestry planting material."],
    ["Water & Irrigation", "Efficient conveyance and low-pressure irrigation for smallholder plots."],
    ["Farmer Capacity Building", "Field demonstrations, practical sessions and follow-up extension support."],
  ] as const,
  image: U("1658666082952-6a112f014a38", 1600),
  gallery: [
    ["/instagram/DY16Bs-jQRD.jpg", "Azolla fronds up close"],
    ["/instagram/DZfD_w_DXX9.jpg", "Seedling nursery rows"],
    [U("1741940365425-1b9a575d373e", 900), "Farmer carrying a bundle of fodder"],
    [U("1658666082952-6a112f014a38", 900), "Bales of conserved fodder"],
  ] as const,
};

export const PROJECT_AREAS = [
  ["Hydroponics", "Controlled-environment production units designed, installed and commissioned by Zarifa engineers.", "hydroponics"],
  ["Greenhouses", "Structural design, cladding, ventilation and integrated irrigation for protected cultivation.", "greenhouses"],
  ["Azolla", "Azolla production systems for low-cost, high-protein on-farm livestock feed.", "azolla-technology"],
  ["Livestock", "Commercial dairy, goat and poultry systems including housing, feeding and fodder conservation.", "livestock-systems"],
  ["Water Systems", "Conveyance, storage and distribution infrastructure sized for farm demand.", "irrigation-systems"],
  ["Solar Projects", "Solar water pumping and renewable energy integration for off-grid agricultural sites.", "renewable-energy"],
  ["Engineering Projects", "Mechanical and civil farm engineering: fabrication, installation and commissioning.", "smart-farm-systems"],
  ["Agricultural Innovation", "Development and field-testing of new agricultural technologies and system designs.", "climate-smart-agriculture"],
  ["Research", "Applied research and technology trials supporting climate-smart production systems.", null],
] as const;

export type CatalogueItem = { slug: string; group: string; title: string; benefit: string; features: string[]; image: string };

export const CATALOGUE: CatalogueItem[] = [
  { slug: "azolla-starter-culture", group: "Biotechnology", title: "Azolla Starter Culture", benefit: "High-protein livestock feed produced on-farm at low cost.", features: ["Live culture, supplied fresh", "Pond sizing guidance", "Harvest and feeding protocol"], image: "/instagram/DY16Bs-jQRD.jpg" },
  { slug: "hydroponic-systems", group: "Controlled environment", title: "Hydroponic Systems", benefit: "Consistent yields with a fraction of conventional water use.", features: ["NFT and substrate configurations", "Nutrient dosing set-up", "Commissioning and training"], image: U("1772075529477-326466ae250d", 900) },
  { slug: "greenhouse-kits", group: "Structures", title: "Greenhouse Kits", benefit: "Protected production with controlled climate and pest pressure.", features: ["Galvanised structural frame", "UV-treated cover", "Ventilation and irrigation options"], image: U("1524486361537-8ad15938e1a3", 900) },
  { slug: "commercial-goat-systems", group: "Livestock engineering", title: "Commercial Goat Systems", benefit: "Purpose-designed housing and feeding for commercial goat units.", features: ["Housing and pen design", "Feeding and watering systems", "Herd management protocols"], image: U("1560819400-434c188f63ef", 900) },
  { slug: "commercial-dairy-systems", group: "Livestock engineering", title: "Commercial Dairy Systems", benefit: "Year-round feed availability and improved milk productivity.", features: ["Shed and parlour layout", "Fodder conservation systems", "Feed ration planning"], image: U("1692210718347-56bcd98c40e1", 900) },
  { slug: "irrigation-systems", group: "Water engineering", title: "Irrigation Systems", benefit: "Precise, efficient water delivery matched to crop demand.", features: ["Drip, sprinkler and solar pumping", "Hydraulic design and sizing", "Installation and servicing"], image: "/instagram/DUZ0y94DEL9.jpg" },
  { slug: "organic-fertilizers", group: "Soil health", title: "Organic Fertilizers", benefit: "Rebuilds soil organic matter and reduces dependence on synthetic inputs.", features: ["Composted organic inputs", "Application guidance", "Bulk supply available"], image: U("1642952273588-ed6fa28870ac", 900) },
  { slug: "training-packages", group: "Capacity building", title: "Training Packages", benefit: "Teams and farmers able to operate systems independently.", features: ["On-farm practical sessions", "Technical manuals", "Follow-up extension support"], image: U("1741940365425-1b9a575d373e", 900) },
  { slug: "engineering-services", group: "Services", title: "Engineering Services", benefit: "End-to-end engineering delivery for commercial farm projects.", features: ["Farm layout and system design", "Fabrication and installation", "Commissioning and maintenance"], image: U("1615811361523-6bd03d7748e7", 900) },
  { slug: "consultancy", group: "Services", title: "Consultancy", benefit: "Investment-grade planning before capital is committed.", features: ["Feasibility and business planning", "Technology selection", "Monitoring and evaluation"], image: IMAGES.farmerPhone },
];

export const RESEARCH_AREAS = [
  ["Research projects", "Studies on soil health, crop varieties, water systems and livestock nutrition."],
  ["Technical papers", "Knowledge shared from Zarifa's field and engineering teams."],
  ["Innovation hub", "Prototyping space for climate-smart tools and farmer-driven ideas."],
  ["Climate technologies", "Testing and validation of emerging climate solutions in Kenyan conditions."],
] as const;

export const PARTNER_GROUPS = [
  ["Government", "National and county government engagement."],
  ["Universities", "Academic collaboration for research and talent development."],
  ["Research institutions", "Applied research and technology validation."],
  ["Private sector", "Commercial agribusiness and supply-chain partners."],
  ["Technology partners", "Hardware, software and precision agriculture technology providers."],
  ["Financial partners", "Financing and investment for farm projects."],
  ["Development partners", "Programme and development collaboration."],
] as const;

export const CAREER_TRACKS = [
  ["Vacancies", "Full-time roles across engineering, agronomy, programmes, finance and communications."],
  ["Internships", "3–6 month internships for students and recent graduates."],
  ["Volunteer opportunities", "Skilled volunteering on real projects, local and international."],
  ["Graduate programme", "A rotation programme for exceptional young professionals."],
] as const;

export const ENGINEERING_IMAGE = U("1615811361523-6bd03d7748e7", 1600);
export const RESEARCH_IMAGE = U("1580982327559-c1202864eb05", 1600);

export const solutionBySlug = (slug: string) => SOLUTIONS.find((s) => s.slug === slug);
export const catalogueBySlug = (slug: string) => CATALOGUE.find((c) => c.slug === slug);

export const INSTAGRAM_URL = "https://www.instagram.com/zarifa.systems/";

/** Zarifa's own Instagram posts (@zarifa.systems). Photos are stored in /public/instagram. */
export type FieldPost = { id: string; date: string; topic: string; title: string; body: string; image: string; video?: boolean };

const ig = (id: string) => `/instagram/${id}.jpg`;
export const postUrl = (p: FieldPost) => `${INSTAGRAM_URL}${p.video ? "reel" : "p"}/${p.id}/`;

export const FIELD_POSTS: FieldPost[] = [
  { id: "DcbwWuLEfUi", date: "2026-08-24", topic: "Precision agriculture", title: "Don't just irrigate the farm. Irrigate the root zone.", body: "Precision agriculture is about placing the right resource, at the right place, at the right time. Less waste. Better targeting. Smarter production. This is agriculture engineered for efficiency.", image: ig("DcbwWuLEfUi") },
  { id: "DZfD_w_DXX9", date: "2026-06-12", topic: "Zarifa farm", title: "More than planting.", body: "It's a process. It's patience. It's progress. Work in progress, built to last.", image: ig("DZfD_w_DXX9") },
  { id: "DY16Bs-jQRD", date: "2026-05-27", topic: "Azolla", title: "Azolla: a smart farming revolution.", body: "Azolla grows in shallow water with minimal input, which makes it ideal for sustainable farming systems. It absorbs carbon rapidly, helping reduce greenhouse gases, and enriches the soil naturally, reducing reliance on chemical farming. Thinking of starting Azolla farming? Get in touch to learn how to start your first bed.", image: ig("DY16Bs-jQRD") },
  { id: "DVBnhehDEeC", date: "2026-02-21", topic: "Aggregation", title: "Harvest season, on repeat.", body: "Good price. Serious quality. Repeat supply guaranteed. Get in touch for details. — Zarifa Farms", image: ig("DVBnhehDEeC") },
  { id: "DVBobHnDPMc", date: "2026-02-21", topic: "Aggregation", title: "Capsicum, harvested right.", body: "Hand-selected, properly matured, and delivered across Kenya through Zarifa's farmer aggregation.", image: ig("DVBobHnDPMc") },
  { id: "DUyMbaGDUD4", date: "2026-02-15", topic: "Insights", title: "Greenhouse eggplant: the numbers.", body: "Recurring cost per cycle: about KSh 150,000. Revenue: KSh 240,000–360,000 on average, for a net of KSh 90,000–210,000 per cycle, with 4–5 cycles a year. The structure lasts 3–5 years. Break-even is about 2.5 tonnes at KSh 60 per kg; anything above is profit.", image: ig("DUyMbaGDUD4") },
  { id: "DUgH39NDVS1", date: "2026-02-08", topic: "Contract farming", title: "Cost reality check at our contract farms.", body: "Set-up and operating costs are tracked on every Zarifa contract farm, with break-even typically within one to two harvests. Data. Drip. Irrigation.", image: ig("DUgH39NDVS1") },
  { id: "DUclv1zjATx", date: "2026-02-06", topic: "Smart farm systems", title: "Anomaly detected. System adjusted. Output protected.", body: "This is how food infrastructure is run.", image: ig("DUclv1zjATx") },
  { id: "DUZ0y94DEL9", date: "2026-02-05", topic: "Insights", title: "Drip irrigation: a cost analysis.", body: "Hardware for one acre of drip comes to about KSh 155,000, with installation about KSh 25,000 — roughly KSh 180,000 per acre in total.", image: ig("DUZ0y94DEL9") },
  { id: "DUZzXk5jIfn", date: "2026-02-05", topic: "Irrigation", title: "Water as a financial asset.", body: "Drip irrigation cuts water costs by 38%, stabilises yield volatility and increases return per acre.", image: ig("DUZzXk5jIfn") },
  { id: "DUXT27YjGYO", date: "2026-02-04", topic: "Zarifa model", title: "Data. Systems. Control. Predictability.", body: "What Zarifa aims for on every farm it works with.", image: ig("DUXT27YjGYO"), video: true },
  { id: "DUXSB6_DBQ3", date: "2026-02-04", topic: "Zarifa farm", title: "Today, maize in the ground.", body: "Tomorrow, resilient food chains.", image: ig("DUXSB6_DBQ3") },
];

export const ZARIFA_MODEL = {
  tagline: "Automation agriculture.",
  promise: "Organising fragmented farms into predictable supply.",
  pillars: ["Data", "Systems", "Control", "Predictability"],
  services: ["Contract farming", "Aggregation", "Market access", "Engineering farm infrastructure", "Land reclamation", "Analysis", "Consultancy", "Drip irrigation", "Greenhouses"],
};
