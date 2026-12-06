export type Startup = {
  id: string;
  name: string;
  domain: string;
  city: string;
  sector: string;
  founders: string[];
  founderTitle: string;
  description: string;
  skills: string[];
  source: string;
  sourceLabel: string;
};

export const startups: Startup[] = [
  {
    id: "sarvam",
    name: "Sarvam AI",
    domain: "sarvam.ai",
    city: "Bengaluru",
    sector: "Applied AI",
    founders: ["Vivek Raghavan", "Pratyush Kumar"],
    founderTitle: "Co-founders",
    description:
      "A full-stack AI platform building and deploying AI models and tools in India.",
    skills: ["AI", "Machine learning", "Python", "NLP", "Developer tools"],
    source: "https://www.sarvam.ai/about-us",
    sourceLabel: "Sarvam AI — About us",
  },
  {
    id: "skyroot",
    name: "Skyroot Aerospace",
    domain: "skyroot.in",
    city: "Hyderabad",
    sector: "Aerospace",
    founders: ["Pawan Kumar Chandana", "Naga Bharath Daka"],
    founderTitle: "Co-founders",
    description:
      "An Indian space company working to make access to space more accessible.",
    skills: ["Aerospace", "Hardware", "Deep tech", "Python", "Systems"],
    source: "https://www.skyroot.in/about-skyroot",
    sourceLabel: "Skyroot — About Skyroot",
  },
  {
    id: "pixxel",
    name: "Pixxel",
    domain: "pixxel.space",
    city: "Bengaluru",
    sector: "Space & climate",
    founders: ["Awais Ahmed", "Kshitij Khandelwal"],
    founderTitle: "Founder & CEO",
    description:
      "A space technology company building hyperspectral Earth-observation satellites and data products.",
    skills: ["Climate tech", "Aerospace", "Remote sensing", "Python", "Data"],
    source: "https://www.pixxel.space/team",
    sourceLabel: "Pixxel — Team",
  },
  {
    id: "dehaat",
    name: "DeHaat",
    domain: "agrevolution.in",
    city: "Patna",
    sector: "Agritech",
    founders: ["Shashank Kumar"],
    founderTitle: "CEO & Co-founder",
    description:
      "An agriculture platform combining services and technology for Indian farmers.",
    skills: ["Agritech", "AI", "Data", "Python", "Product"],
    source: "https://agrevolution.in/careers",
    sourceLabel: "DeHaat — Careers",
  },
  {
    id: "niramai",
    name: "Niramai",
    domain: "niramai.com",
    city: "Bengaluru",
    sector: "Healthtech",
    founders: ["Geetha Manjunath"],
    founderTitle: "Founder & CEO",
    description:
      "A health technology company applying AI and thermal imaging to breast health screening.",
    skills: ["AI", "Machine learning", "Healthtech", "Python", "Data"],
    source: "https://niramai.com/niramai-about-us-2/",
    sourceLabel: "Niramai — About us",
  },
];
