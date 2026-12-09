// Seeds the Sanity dataset with the initial, factual portfolio content.
// Safe to re-run: uses createIfNotExists, so edits made in the admin are never overwritten.
// Usage: npm run seed   (needs NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local)
import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!projectId || !token) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-10-01",
  token,
  useCdn: false,
});

let k = 0;
const key = () => `k${(k++).toString(36)}`;
const block = (text, style = "normal") => ({
  _type: "block",
  _key: key(),
  style,
  markDefs: [],
  children: [{ _type: "span", _key: key(), text, marks: [] }],
});

const interests = [
  "Artificial Intelligence",
  "Machine Learning",
  "AIoT",
  "Embedded Systems",
  "Wireless Communication",
  "Signal Processing",
  "Intelligent Engineering Systems",
];

const docs = [
  {
    _id: "siteSettings",
    _type: "siteSettings",
    title: "Tamjid Tahmid",
    description:
      "Tamjid Tahmid — Electrical and Electronic Engineering undergraduate at Ahsanullah University of Science and Technology, researching AI, AIoT and embedded systems.",
    keywords: ["Tamjid Tahmid", "EEE", "AUST", "AIoT", "Embedded Systems", "Machine Learning", "Wireless Communication"],
    contactFormEnabled: true,
    footerNote: "Electrical & Electronic Engineering · AI, AIoT and embedded systems.",
  },
  {
    _id: "profile",
    _type: "profile",
    name: "Tamjid Tahmid",
    headline: "Electrical & Electronic Engineering undergraduate working on AIoT, embedded machine learning and intelligent engineering systems.",
    affiliation: "Ahsanullah University of Science and Technology",
    shortBio:
      "I am a B.Sc. student in Electrical and Electronic Engineering at Ahsanullah University of Science and Technology (AUST). My work sits where embedded hardware meets machine learning — building sensing systems that can make decisions on the device itself.",
    bio: [
      block(
        "I am an undergraduate student in Electrical and Electronic Engineering at Ahsanullah University of Science and Technology (AUST), expected to graduate in December 2027.",
      ),
      block(
        "My research interests include artificial intelligence, machine learning, AIoT, embedded systems, wireless communication and signal processing. I am particularly interested in intelligent engineering systems that combine low-cost sensing hardware with on-device machine learning.",
      ),
      block(
        "My current research is an AIoT-driven smart water heater built around the ESP32-S3 with water-quality and temperature sensing and embedded machine-learning models.",
      ),
      block(
        "Alongside research, I serve in student leadership roles in the IEEE AUST Student Branch, the IEEE SPS & IEEE ComSoc joint student branch chapter at AUST, and the AUST Cyber Security & AI Club.",
      ),
    ],
    researchInterests: interests,
    showEmail: false,
    socialLinks: [{ _key: key(), _type: "social", platform: "GitHub", url: "https://github.com/Tamjid-max" }],
  },
  {
    _id: "education-bsc",
    _type: "education",
    degree: "B.Sc. in Electrical and Electronic Engineering",
    institution: "Ahsanullah University of Science and Technology",
    endDate: "2027-12-01",
    expected: true,
    order: 1,
  },
  { _id: "education-hsc", _type: "education", degree: "Higher Secondary Certificate (HSC)", field: "Science", result: "GPA 5.00", order: 2 },
  { _id: "education-ssc", _type: "education", degree: "Secondary School Certificate (SSC)", field: "Science", result: "GPA 5.00", order: 3 },
  {
    _id: "research-smart-water-heater",
    _type: "research",
    title: "AIoT-Driven Smart Water Heater",
    slug: { _type: "slug", current: "aiot-smart-water-heater" },
    summary:
      "An ESP32-S3 based smart water heater that monitors water quality and temperature with pH, TDS, turbidity and DS18B20 sensors and uses machine-learning models for intelligent, on-device decision making.",
    technologies: ["ESP32-S3", "pH sensor", "TDS sensor", "Turbidity sensor", "DS18B20", "XGBoost", "Random Forest", "LightGBM", "Embedded ML"],
    keyResults: [{ _key: key(), _type: "metric", label: "Reported test accuracy", value: "97.94%" }],
    body: [
      block("Overview", "h3"),
      block(
        "This project combines embedded sensing with machine learning to build a smarter water heater. An ESP32-S3 microcontroller collects water-quality and temperature readings, and trained models analyse the data to support intelligent operation.",
      ),
      block("Sensing hardware", "h3"),
      block("The system uses pH, total dissolved solids (TDS) and turbidity sensors to characterise water quality, and a DS18B20 digital sensor for temperature."),
      block("Machine learning", "h3"),
      block(
        "Tree-based ensemble models — XGBoost, Random Forest and LightGBM — were trained and compared on the sensor data, with a focus on models suitable for embedded deployment. The reported test accuracy is 97.94%.",
      ),
    ],
    featured: true,
    order: 1,
  },
  {
    _id: "leadership-ieee-aust",
    _type: "leadership",
    role: "Publicity & Branding Director",
    organization: "IEEE AUST Student Branch",
    order: 1,
  },
  {
    _id: "leadership-ieee-sps-comsoc",
    _type: "leadership",
    role: "Secretary",
    organization: "IEEE SPS & IEEE ComSoc Joint Student Branch Chapter, AUST",
    order: 2,
  },
  {
    _id: "leadership-aust-csai",
    _type: "leadership",
    role: "Member, Academic & Research Wing",
    organization: "AUST Cyber Security & AI Club",
    order: 3,
  },
  {
    _id: "skills-embedded",
    _type: "skillCategory",
    name: "Embedded systems & sensing",
    skills: ["ESP32-S3", "pH, TDS & turbidity sensors", "DS18B20", "Embedded ML"],
    order: 1,
  },
  {
    _id: "skills-ml",
    _type: "skillCategory",
    name: "Machine learning",
    skills: ["XGBoost", "Random Forest", "LightGBM"],
    order: 2,
  },
];

const tx = client.transaction();
docs.forEach((d) => tx.createIfNotExists(d));
await tx.commit();
console.log(`Seeded ${docs.length} documents (existing documents left unchanged).`);
