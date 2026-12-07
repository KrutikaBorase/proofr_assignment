export type Tone = "Professional" | "Friendly" | "Concise";

export type UserProfile = {
  name: string;
  email: string;
  confirmTestEmail: boolean;
  role: string;
  education: string;
  previousCompanies: string;
  experience: string;
  skills: string;
  interests: string;
  preferredSectors: string;
  preferredLocations: string;
  introduction: string;
  github: string;
  linkedin: string;
  portfolio: string;
  isDemo: boolean;
};

export type Founder = {
  id: string;
  name: string;
  role: string;
  background: string | null;
  previousExperience: string[];
  education: string | null;
  source: string;
  sourceLabel: string;
};

export type Startup = {
  id: string;
  name: string;
  website: string;
  city: string;
  sector: string;
  description: string;
  domains: string[];
  companySource: string;
  companySourceLabel: string;
  verifiedOn: string;
  founders: Founder[];
};

export type OutreachStatus =
  | "Draft"
  | "Ready to send"
  | "Contacted"
  | "Replied"
  | "Follow-up needed"
  | "Closed";

export type TestEmailStatus =
  | "Not tested"
  | "Compose opened"
  | "Sent (user confirmed)"
  | "Received (user confirmed)";

export type ProfileSnapshot = Omit<UserProfile, "email" | "confirmTestEmail" | "isDemo">;

export type Outreach = {
  id: string;
  founderId: string;
  startupId: string;
  subject: string;
  body: string;
  tone: Tone;
  outreachStatus: OutreachStatus;
  testEmailStatus: TestEmailStatus;
  notes: string;
  followUpDate: string;
  createdAt: string;
  updatedAt: string;
  manuallyEdited: boolean;
  profileSnapshot: ProfileSnapshot | null;
};

export type MatchFactor = {
  label: string;
  points: number;
  earned: number;
  matched: string[];
  explanation: string;
};

export type MatchResult = {
  score: number;
  availablePoints: number;
  factors: MatchFactor[];
  matchedTerms: string[];
};

export const STORAGE_KEYS = {
  profile: "founderloop.profile.v2",
  outreach: "founderloop.outreach.v2",
  legacyProfile: "founderloop.profile.v1",
  legacyOutreach: "founderloop.outreach.v1",
} as const;

export const emptyProfile: UserProfile = {
  name: "",
  email: "",
  confirmTestEmail: false,
  role: "",
  education: "",
  previousCompanies: "",
  experience: "",
  skills: "",
  interests: "",
  preferredSectors: "",
  preferredLocations: "",
  introduction: "",
  github: "",
  linkedin: "",
  portfolio: "",
  isDemo: false,
};

export const sampleProfile: UserProfile = {
  ...emptyProfile,
  name: "Jordan Lee",
  role: "Software engineer",
  experience: "Built small web applications using JavaScript and React.",
  skills: "JavaScript, React, TypeScript",
  interests: "Applied AI, climate technology",
  preferredSectors: "Applied AI, Space & climate",
  introduction: "I enjoy building useful products and learning from early-stage teams.",
  isDemo: true,
};

export const outreachStatuses: OutreachStatus[] = [
  "Draft",
  "Ready to send",
  "Contacted",
  "Replied",
  "Follow-up needed",
  "Closed",
];

export const testEmailStatuses: TestEmailStatus[] = [
  "Not tested",
  "Compose opened",
  "Sent (user confirmed)",
  "Received (user confirmed)",
];

const aliases: Record<string, string> = {
  ai: "artificial intelligence",
  "artificial intelligence": "artificial intelligence",
  ml: "machine learning",
  "machine learning": "machine learning",
  nlp: "natural language processing",
  "natural language processing": "natural language processing",
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  "climate tech": "climate technology",
  climate: "climate technology",
  "climate technology": "climate technology",
  agritech: "agricultural technology",
  "agri tech": "agricultural technology",
  "agricultural technology": "agricultural technology",
  "earth observation": "earth observation",
  "remote sensing": "earth observation",
  "full stack": "full-stack",
  fullstack: "full-stack",
  "full-stack": "full-stack",
  "web development": "web development",
  frontend: "front-end",
  front_end: "front-end",
  backend: "back-end",
  back_end: "back-end",
};

const roleDomains: Array<{ terms: string[]; domains: string[] }> = [
  { terms: ["full-stack", "front-end", "back-end", "software engineer", "web developer"], domains: ["developer tools", "software", "web development"] },
  { terms: ["machine learning", "ai engineer", "ml engineer", "research engineer"], domains: ["artificial intelligence", "machine learning", "language models"] },
  { terms: ["data scientist", "data engineer", "analytics"], domains: ["data", "Earth observation", "language models"] },
  { terms: ["aerospace", "rocket", "mechanical engineer", "avionics"], domains: ["aerospace", "launch vehicles", "precision engineering", "space"] },
  { terms: ["product manager", "product designer"], domains: ["product", "developer tools"] },
];

export function normalizeTerm(value: string): string {
  const normal = value.trim().toLocaleLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  return aliases[normal] ?? normal;
}

export function normalizeList(value: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of value.split(/[,\n]/)) {
    const item = part.trim().replace(/\s+/g, " ");
    const key = normalizeTerm(item);
    if (item && !seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

export function normalizeListField(value: string): string {
  return normalizeList(value).join(", ");
}

export function profileSnapshot(profile: UserProfile): ProfileSnapshot {
  const { email: _email, confirmTestEmail: _confirm, isDemo: _isDemo, ...snapshot } = profile;
  return snapshot;
}

export function isProfileSnapshotCurrent(
  profile: UserProfile,
  snapshot: ProfileSnapshot | null,
): boolean {
  return snapshot !== null && JSON.stringify(profileSnapshot(profile)) === JSON.stringify(snapshot);
}

export function scoreStartup(profile: UserProfile, startup: Startup): MatchResult {
  const domains = startup.domains.map(normalizeTerm);
  const factors: MatchFactor[] = [];
  const addFactor = (label: string, points: number, inputs: string[], matches: string[], explanation: string) => {
    if (!inputs.length) return;
    const uniqueInputs = [...new Set(inputs.map(normalizeTerm))];
    const uniqueMatches = [...new Set(matches.map(normalizeTerm))];
    const earned = Math.round(points * uniqueMatches.length / uniqueInputs.length);
    factors.push({
      label,
      points,
      earned,
      matched: uniqueMatches,
      explanation: uniqueMatches.length
        ? explanation.replace("{matches}", uniqueMatches.join(", "))
        : "No direct overlap found in the details entered.",
    });
  };

  const skills = normalizeList(profile.skills);
  const skillMatches = skills.filter((skill) => domains.includes(normalizeTerm(skill)));
  addFactor("Skills", 40, skills, skillMatches, "Your {matches} skills align with the company's stated technology domains.");

  const interests = [...normalizeList(profile.interests), ...normalizeList(profile.preferredSectors)];
  const interestMatches = interests.filter((interest) => {
    const normalized = normalizeTerm(interest);
    return normalized === normalizeTerm(startup.sector) || domains.includes(normalized);
  });
  addFactor("Interests & sector", 25, interests, interestMatches, "Your interest in {matches} overlaps with the company's sector or stated domains.");

  const role = profile.role.trim().toLocaleLowerCase();
  const relevantRoleDomains = roleDomains
    .filter((entry) => entry.terms.some((term) => role.includes(term)))
    .flatMap((entry) => entry.domains.map(normalizeTerm));
  const matchedRoleDomains = relevantRoleDomains.filter((domain) => domains.includes(domain));
  if (role && relevantRoleDomains.length) {
    addFactor(
      "Role alignment",
      20,
      relevantRoleDomains,
      matchedRoleDomains,
      "Your target role maps to the company's stated {matches} work.",
    );
  }

  const experienceTerms = extractKnownTerms(`${profile.experience}\n${profile.previousCompanies}`);
  const experienceMatches = experienceTerms.filter((term) => domains.includes(normalizeTerm(term)));
  addFactor(
    "Experience",
    10,
    experienceTerms,
    experienceMatches,
    "Your experience mentioning {matches} is relevant to the company's stated domains.",
  );

  const locations = normalizeList(profile.preferredLocations);
  const locationMatches = locations.filter((location) =>
    normalizeTerm(startup.city).includes(normalizeTerm(location))
      || normalizeTerm(location).includes(normalizeTerm(startup.city)),
  );
  addFactor("Location", 5, locations, locationMatches, "Your preferred location includes {matches}.");

  const availablePoints = factors.reduce((total, factor) => total + factor.points, 0);
  const weightedScore = factors.reduce((total, factor) => total + factor.earned, 0);
  const score = availablePoints ? Math.round((weightedScore / availablePoints) * 100) : 0;
  return {
    score,
    availablePoints,
    factors,
    matchedTerms: [...new Set(factors.flatMap((factor) => factor.matched))],
  };
}

function extractKnownTerms(text: string): string[] {
  const knownTerms = [
    "artificial intelligence", "AI", "machine learning", "ML", "natural language processing", "NLP",
    "developer tools", "Indian languages", "language models", "aerospace",
    "launch vehicles", "precision engineering", "Earth observation",
    "hyperspectral imaging", "climate", "agriculture", "farmer services",
    "market access", "agri technology", "medical technology", "thermal imaging",
    "healthcare", "javascript", "typescript", "python", "react", "web development",
  ];
  const lower = text.toLocaleLowerCase();
  const found = knownTerms.filter((term) => {
    const pattern = new RegExp(`(^|[^a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
    return pattern.test(lower);
  }).map(normalizeTerm);
  for (const [alias, canonical] of Object.entries(aliases)) {
    if (alias !== canonical && new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i").test(lower)) {
      found.push(canonical);
    }
  }
  return [...new Set(found)];
}

export function buildMatchReason(result: MatchResult): string {
  if (!result.availablePoints) return "Add skills or interests to your profile to see a relevance score.";
  const matchingFactors = result.factors.filter((factor) => factor.matched.length);
  if (!matchingFactors.length) return "No direct overlap found in the details entered. Review the company profile to decide whether it interests you.";
  return matchingFactors.map((factor) => factor.explanation).join(" ");
}

export function generateEmail(
  profile: UserProfile,
  startup: Startup,
  founder: Founder,
  tone: Tone,
): { subject: string; body: string } {
  const name = profile.name.trim();
  const role = profile.role.trim();
  const salutation = founder.name.split(/\s+/)[0];
  const relevantSkills = normalizeList(profile.skills)
    .filter((skill) => startup.domains.some((domain) => normalizeTerm(domain) === normalizeTerm(skill)))
    .slice(0, 3);
  const selectedSkills = relevantSkills;
  const sentences = [
    `Hi ${salutation},`,
    `I'm ${name}, a ${role}.`,
  ];

  const introduction = profile.introduction.trim();
  if (introduction) sentences.push(introduction);
  const experience = profile.experience.trim();
  if (experience) sentences.push(`Relevant experience: "${trimSentence(experience)}."`);
  const education = profile.education.trim();
  if (education) sentences.push(`Education: ${trimSentence(education)}.`);
  if (profile.previousCompanies.trim()) {
    sentences.push(`Previous experience: ${normalizeList(profile.previousCompanies).slice(0, 2).join(" and ")}.`);
  }
  if (selectedSkills.length) sentences.push(`My relevant skills include ${selectedSkills.join(", ")}.`);

  const interest = normalizeList(profile.interests)[0] ?? normalizeList(profile.preferredSectors)[0];
  if (interest) {
    sentences.push(`I'm interested in ${interest}, and ${startup.name}'s work in ${startup.sector} caught my attention.`);
  } else {
    sentences.push(`${startup.name}'s work in ${startup.sector} caught my attention.`);
  }

  if (tone === "Concise") {
    sentences.push(`Would you be open to a brief conversation about your work and where a ${role} might contribute?`);
  } else if (tone === "Friendly") {
    sentences.push(`If you have time, I'd love to hear what the team is working on and where a ${role} could be helpful. Would you be open to a short chat?`);
  } else {
    sentences.push(`Would you be open to a short conversation about your team's work and where a ${role} could contribute?`);
  }
  sentences.push("No worries if the timing isn't right.", `Best,\n${name}`);

  return {
    subject: tone === "Concise" ? `A quick question about ${startup.name}` : `Question about ${startup.name}'s work`,
    body: sentences.join("\n\n"),
  };
}

function trimSentence(value: string): string {
  return value.trim().replace(/[.!?]+$/, "");
}

export function countWords(value: string): number {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function isOutreachStatus(value: unknown): value is OutreachStatus {
  return outreachStatuses.includes(value as OutreachStatus);
}

export function isTestEmailStatus(value: unknown): value is TestEmailStatus {
  return testEmailStatuses.includes(value as TestEmailStatus);
}

export function isTone(value: unknown): value is Tone {
  return value === "Professional" || value === "Friendly" || value === "Concise";
}

export function isUserProfile(value: unknown): value is UserProfile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  const textFields: Array<keyof UserProfile> = [
    "name", "email", "role", "education", "previousCompanies", "experience",
    "skills", "interests", "preferredSectors", "preferredLocations",
    "introduction", "github", "linkedin", "portfolio",
  ];
  return textFields.every((field) => typeof profile[field] === "string")
    && typeof profile.confirmTestEmail === "boolean"
    && typeof profile.isDemo === "boolean";
}

export function isOutreachList(value: unknown, founderIds: Set<string>): value is Outreach[] {
  return Array.isArray(value) && value.every((item: unknown) => {
    if (typeof item !== "object" || item === null) return false;
    const draft = item as Record<string, unknown>;
    const snapshot = draft.profileSnapshot;
    return typeof draft.id === "string"
      && founderIds.has(String(draft.founderId))
      && typeof draft.startupId === "string"
      && typeof draft.subject === "string"
      && typeof draft.body === "string"
      && isTone(draft.tone)
      && isOutreachStatus(draft.outreachStatus)
      && isTestEmailStatus(draft.testEmailStatus)
      && typeof draft.notes === "string"
      && typeof draft.followUpDate === "string"
      && typeof draft.createdAt === "string"
      && typeof draft.updatedAt === "string"
      && typeof draft.manuallyEdited === "boolean"
      && (snapshot === null || isProfileSnapshot(snapshot));
  });
}

function isProfileSnapshot(value: unknown): value is ProfileSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const snapshot = value as Record<string, unknown>;
  return [
    "name", "role", "education", "previousCompanies", "experience", "skills",
    "interests", "preferredSectors", "preferredLocations", "introduction",
    "github", "linkedin", "portfolio",
  ].every((key) => typeof snapshot[key] === "string");
}

type LoadResult<T> = { value: T; warning: string | null; migrated: boolean };

function readJson(key: string): unknown {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) as unknown : null;
}

export function loadProfile(): LoadResult<UserProfile> {
  try {
    const current = readJson(STORAGE_KEYS.profile);
    if (isUserProfile(current)) return { value: current, warning: null, migrated: false };
    if (current !== null) {
      return { value: emptyProfile, warning: "Saved profile data is invalid. Start with a new profile or use the sample profile.", migrated: false };
    }

    const legacy = readJson(STORAGE_KEYS.legacyProfile);
    if (!legacy || typeof legacy !== "object") return { value: emptyProfile, warning: null, migrated: false };
    const old = legacy as Record<string, unknown>;
    if (["name", "email", "role", "background", "skills", "interests"].some((key) => typeof old[key] !== "string")) {
      return { value: emptyProfile, warning: "Older saved profile data could not be read. You can create a new profile.", migrated: false };
    }
    const wasBuiltInDemo = old.name === "Alex Morgan"
      && old.email === ""
      && old.role === "Full-stack engineer"
      && old.background === "I build thoughtful web products and enjoy turning ambiguous problems into useful tools."
      && old.skills === "React, TypeScript, Python"
      && old.interests === "AI, climate tech";
    if (wasBuiltInDemo) {
      return { value: emptyProfile, warning: "Your old sample profile was replaced with a blank profile. Use the clearly labelled sample profile if you want to explore.", migrated: true };
    }
    return {
      value: {
        ...emptyProfile,
        name: String(old.name),
        email: String(old.email),
        confirmTestEmail: old.confirmTestEmail === true,
        role: String(old.role),
        experience: String(old.background),
        skills: normalizeListField(String(old.skills)),
        interests: normalizeListField(String(old.interests)),
      },
      warning: "Your saved profile was updated to the new format. Please review it before creating a draft.",
      migrated: true,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { value: emptyProfile, warning: `Could not read the saved profile: ${detail}`, migrated: false };
  }
}

export function loadOutreach(startups: Startup[]): LoadResult<Outreach[]> {
  const founderIds = new Set(startups.flatMap((startup) => startup.founders.map((founder) => founder.id)));
  try {
    const current = readJson(STORAGE_KEYS.outreach);
    if (isOutreachList(current, founderIds)) return { value: current, warning: null, migrated: false };
    if (current !== null) return { value: [], warning: "Saved outreach data could not be validated. A fresh workspace is ready.", migrated: false };

    const legacy = readJson(STORAGE_KEYS.legacyOutreach);
    if (!Array.isArray(legacy)) return { value: [], warning: null, migrated: false };
    const converted: Outreach[] = [];
    for (const item of legacy) {
      if (typeof item !== "object" || item === null) continue;
      const old = item as Record<string, unknown>;
      const startup = startups.find((candidate) => candidate.id === old.startupId);
      const founder = startup?.founders[0];
      if (!startup || !founder || typeof old.id !== "string" || typeof old.subject !== "string" || typeof old.body !== "string") continue;
      const oldStatus = old.status;
      converted.push({
        id: old.id,
        founderId: founder.id,
        startupId: startup.id,
        subject: old.subject,
        body: old.body,
        tone: "Professional",
        outreachStatus: oldStatus === "Contacted outside demo" ? "Contacted" : oldStatus === "Reply received" ? "Replied" : "Draft",
        testEmailStatus: oldStatus === "Test sent to self" ? "Sent (user confirmed)" : "Not tested",
        notes: typeof old.nextStep === "string" ? old.nextStep : "",
        followUpDate: "",
        createdAt: typeof old.updatedAt === "string" ? old.updatedAt : new Date(0).toISOString(),
        updatedAt: typeof old.updatedAt === "string" ? old.updatedAt : new Date(0).toISOString(),
        manuallyEdited: true,
        profileSnapshot: null,
      });
    }
    return {
      value: converted,
      warning: converted.length
        ? "Older drafts were kept. Their profile versions are unknown, so review them before reuse."
        : null,
      migrated: converted.length > 0,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { value: [], warning: `Could not read saved outreach: ${detail}`, migrated: false };
  }
}
