import type { Startup } from "./domain";

export const startupDataVerifiedOn = "2026-12-07";

export const startups: Startup[] = [
  {
    id: "sarvam",
    name: "Sarvam AI",
    website: "https://www.sarvam.ai",
    city: "Bengaluru",
    sector: "Applied AI",
    description:
      "Builds a full-stack AI platform and models for Indian languages and everyday use.",
    domains: ["AI", "Indian languages", "language models", "developer tools"],
    companySource: "https://www.sarvam.ai/about-us",
    companySourceLabel: "Sarvam AI — About us",
    verifiedOn: startupDataVerifiedOn,
    founders: [
      {
        id: "vivek-raghavan",
        name: "Vivek Raghavan",
        role: "Co-founder",
        background:
          "Sarvam says he brings experience building India's digital public infrastructure.",
        previousExperience: ["India's digital public infrastructure"],
        education: null,
        source: "https://www.sarvam.ai/about-us",
        sourceLabel: "Sarvam AI — About us",
      },
      {
        id: "pratyush-kumar",
        name: "Pratyush Kumar",
        role: "Co-founder",
        background:
          "Sarvam says he has led open-source AI efforts for Indian languages.",
        previousExperience: ["Open-source AI efforts for Indian languages"],
        education: null,
        source: "https://www.sarvam.ai/about-us",
        sourceLabel: "Sarvam AI — About us",
      },
    ],
  },
  {
    id: "skyroot",
    name: "Skyroot Aerospace",
    website: "https://www.skyroot.in",
    city: "Hyderabad",
    sector: "Aerospace",
    description:
      "Develops launch vehicles to make access to space more accessible.",
    domains: ["aerospace", "launch vehicles", "precision engineering", "space"],
    companySource: "https://www.skyroot.in/about-skyroot",
    companySourceLabel: "Skyroot — About Skyroot",
    verifiedOn: startupDataVerifiedOn,
    founders: [
      {
        id: "pawan-chandana",
        name: "Pawan Kumar Chandana",
        role: "Co-founder & CEO",
        background:
          "Skyroot describes its founders as space scientists turned entrepreneurs.",
        previousExperience: [],
        education: null,
        source: "https://www.skyroot.in/about-skyroot",
        sourceLabel: "Skyroot — Leadership",
      },
      {
        id: "naga-bharath-daka",
        name: "Naga Bharath Daka",
        role: "Co-founder & CTO",
        background:
          "Skyroot describes its founders as space scientists turned entrepreneurs.",
        previousExperience: [],
        education: null,
        source: "https://www.skyroot.in/about-skyroot",
        sourceLabel: "Skyroot — Leadership",
      },
    ],
  },
  {
    id: "pixxel",
    name: "Pixxel",
    website: "https://www.pixxel.space",
    city: "Bengaluru",
    sector: "Space & climate",
    description:
      "Builds hyperspectral Earth-observation satellites and data products.",
    domains: ["space technology", "Earth observation", "hyperspectral imaging", "climate"],
    companySource: "https://www.pixxel.space/team",
    companySourceLabel: "Pixxel — Team",
    verifiedOn: startupDataVerifiedOn,
    founders: [
      {
        id: "awais-ahmed",
        name: "Awais Ahmed",
        role: "Founder & CEO",
        background: null,
        previousExperience: [],
        education: null,
        source: "https://www.pixxel.space/team",
        sourceLabel: "Pixxel — Team",
      },
      {
        id: "kshitij-khandelwal",
        name: "Kshitij Khandelwal",
        role: "Founder & CTO",
        background: null,
        previousExperience: [],
        education: null,
        source: "https://www.pixxel.space/team",
        sourceLabel: "Pixxel — Team",
      },
    ],
  },
  {
    id: "dehaat",
    name: "DeHaat",
    website: "https://agrevolution.in",
    city: "Patna",
    sector: "Agritech",
    description:
      "Provides agricultural products, services, market links, and technology-enabled farmer support.",
    domains: ["agriculture", "farmer services", "market access", "agri technology"],
    companySource: "https://agrevolution.in/company",
    companySourceLabel: "DeHaat — Company",
    verifiedOn: startupDataVerifiedOn,
    founders: [
      {
        id: "shashank-kumar",
        name: "Shashank Kumar",
        role: "CEO & Co-founder",
        background: null,
        previousExperience: [],
        education: null,
        source: "https://agrevolution.in/careers",
        sourceLabel: "DeHaat — Careers",
      },
    ],
  },
  {
    id: "niramai",
    name: "Niramai",
    website: "https://niramai.com",
    city: "Bengaluru",
    sector: "Healthtech",
    description:
      "Uses AI and thermal imaging to support non-invasive breast health screening.",
    domains: ["AI", "medical technology", "thermal imaging", "healthcare"],
    companySource: "https://niramai.com/niramai-about-us-2/",
    companySourceLabel: "Niramai — About us",
    verifiedOn: startupDataVerifiedOn,
    founders: [
      {
        id: "geetha-manjunath",
        name: "Geetha Manjunath",
        role: "Founder, CEO & CTO",
        background:
          "Niramai's bio describes her work in AI research and IT innovation.",
        previousExperience: ["Lab Director, AI Research at Xerox", "Principal Scientist at Hewlett Packard Labs"],
        education:
          "PhD from the Indian Institute of Science; management education at Kellogg School of Management",
        source: "https://niramai.com/team/geetha-manjunath/",
        sourceLabel: "Niramai — Geetha Manjunath",
      },
    ],
  },
];
