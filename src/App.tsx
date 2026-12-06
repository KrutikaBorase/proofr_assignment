import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { startups } from "./data";
import type { Startup } from "./data";

type UserProfile = {
  name: string;
  email: string;
  confirmTestEmail: boolean;
  role: string;
  background: string;
  skills: string;
  interests: string;
};

type Outreach = {
  id: string;
  startupId: string;
  subject: string;
  body: string;
  status: "Draft" | "Test sent to self" | "Contacted outside demo" | "Reply received";
  nextStep: string;
  updatedAt: string;
};

type Page = "discover" | "profile" | "outreach";

const STORAGE_KEYS = {
  profile: "founderloop.profile.v1",
  outreach: "founderloop.outreach.v1",
};
const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function isOutreachStatus(value: unknown): value is Outreach["status"] {
  return value === "Draft"
    || value === "Test sent to self"
    || value === "Contacted outside demo"
    || value === "Reply received";
}

function readOutreachStatus(value: string): Outreach["status"] | null {
  if (isOutreachStatus(value)) return value;
  return null;
}

const defaultProfile: UserProfile = {
  name: "Alex Morgan",
  email: "",
  confirmTestEmail: false,
  role: "Full-stack engineer",
  background: "I build thoughtful web products and enjoy turning ambiguous problems into useful tools.",
  skills: "React, TypeScript, Python",
  interests: "AI, climate tech",
};

function isProfile(value: unknown): value is UserProfile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  return ["name", "email", "role", "background", "skills", "interests"].every(
    (key) => typeof profile[key] === "string",
  ) && typeof profile.confirmTestEmail === "boolean";
}

function isOutreachList(value: unknown): value is Outreach[] {
  return Array.isArray(value) && value.every((item: unknown) => {
    if (typeof item !== "object" || item === null) return false;
    const outreach = item as Record<string, unknown>;
    return typeof outreach.id === "string"
      && typeof outreach.startupId === "string"
      && startups.some((startup) => startup.id === outreach.startupId)
      && typeof outreach.subject === "string"
      && typeof outreach.body === "string"
      && isOutreachStatus(outreach.status)
      && typeof outreach.nextStep === "string"
      && typeof outreach.updatedAt === "string";
  });
}

type StoredValue<T> = { value: T; warning: string | null };

function readStored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): StoredValue<T> {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return { value: fallback, warning: null };
    const parsed: unknown = JSON.parse(stored);
    if (!isValid(parsed)) {
      return { value: fallback, warning: `Saved ${key.includes("profile") ? "profile" : "outreach"} data is invalid; using a fresh local copy.` };
    }
    return { value: parsed, warning: null };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { value: fallback, warning: `Could not read saved data from this browser: ${detail}` };
  }
}

function terms(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function matchesFor(profile: UserProfile, startup: Startup): string[] {
  const profileTerms = [...terms(profile.skills), ...terms(profile.interests)];
  const matches = startup.skills.filter((tag) =>
    profileTerms.some((term) => term === tag.toLowerCase() || term.includes(tag.toLowerCase()) || tag.toLowerCase().includes(term)),
  );
  return [...new Set(matches)];
}

function rankFor(profile: UserProfile, startup: Startup): number {
  const skills = terms(profile.skills);
  const interests = terms(profile.interests);
  const tags = startup.skills.map((tag) => tag.toLowerCase());
  const skillMatches = tags.filter((tag) => skills.some((term) => term.includes(tag) || tag.includes(term))).length;
  const interestMatches = tags.filter((tag) => interests.some((term) => term.includes(tag) || tag.includes(term))).length;
  const roleMatch = terms(profile.role).some((term) => tags.some((tag) => tag.includes(term) || term.includes(tag)));
  return skillMatches * 18 + interestMatches * 14 + (roleMatch ? 10 : 0);
}

function draftFor(profile: UserProfile, startup: Startup): { subject: string; body: string } {
  const firstName = startup.founders[0].split(" ")[0];
  const interest = profile.interests.split(/[,\n]/).map((item) => item.trim()).find(Boolean) ?? startup.sector.toLowerCase();
  const skillList = profile.skills
    .split(/[,\n]/)
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(", ");
  const background = profile.background.trim();
  return {
    subject: `A question about ${startup.name}`,
    body: `Hi ${firstName},\n\nI’m ${profile.name}, a ${profile.role}. ${background}\n\nI’m especially interested in ${interest}, and noticed ${startup.name} is ${startup.description.charAt(0).toLowerCase()}${startup.description.slice(1)} I’d love to learn what problems your team is focused on and where someone with ${skillList || "my background"} could be useful.\n\nWould you be open to a short conversation? No worries if now isn’t a good time.\n\nBest,\n${profile.name}`,
  };
}

function makeOutreach(profile: UserProfile, startup: Startup): Outreach {
  const draft = draftFor(profile, startup);
  return {
    id: `${startup.id}-${Date.now()}`,
    startupId: startup.id,
    ...draft,
    status: "Draft",
    nextStep: "",
    updatedAt: new Date().toISOString(),
  };
}

function App() {
  const [initialData] = useState(() => ({
    profile: readStored(STORAGE_KEYS.profile, defaultProfile, isProfile),
    outreach: readStored(STORAGE_KEYS.outreach, [], isOutreachList),
  }));
  const [profile, setProfile] = useState(initialData.profile.value);
  const [outreach, setOutreach] = useState(initialData.outreach.value);
  const [storageWarning, setStorageWarning] = useState(
    initialData.profile.warning ?? initialData.outreach.warning,
  );
  const [page, setPage] = useState<Page>("discover");
  const [selectedId, setSelectedId] = useState(startups[0].id);
  const [activeOutreachId, setActiveOutreachId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All sectors");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setStorageWarning(`Could not save your profile in this browser: ${detail}`);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.outreach, JSON.stringify(outreach));
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setStorageWarning(`Could not save outreach in this browser: ${detail}`);
    }
  }, [outreach]);

  const sortedStartups = useMemo(
    () => [...startups].sort((a, b) => rankFor(profile, b) - rankFor(profile, a)),
    [profile],
  );
  const filteredStartups = sortedStartups.filter((startup) => {
    const matchesQuery = `${startup.name} ${startup.founders.join(" ")} ${startup.sector}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesQuery && (sector === "All sectors" || startup.sector === sector);
  });
  const selectedStartup = startups.find((startup) => startup.id === selectedId) ?? startups[0];
  const activeOutreach = outreach.find((item) => item.id === activeOutreachId) ?? null;
  const activeStartup = activeOutreach
    ? startups.find((startup) => startup.id === activeOutreach.startupId)
    : undefined;
  const sectors = ["All sectors", ...new Set(startups.map((startup) => startup.sector))];
  const emailIsConfirmed = profile.confirmTestEmail && emailPattern.test(profile.email);

  function updateProfile<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setProfile((current) => ({
      ...current,
      [key]: value,
      ...(key === "email" ? { confirmTestEmail: false } : {}),
    }));
    setProfileSaved(false);
  }

  function createDraft(startup: Startup) {
    const existing = outreach.find((item) => item.startupId === startup.id);
    if (existing) {
      setActiveOutreachId(existing.id);
    } else {
      const newDraft = makeOutreach(profile, startup);
      setOutreach((current) => [newDraft, ...current]);
      setActiveOutreachId(newDraft.id);
    }
    setPage("outreach");
  }

  function updateOutreach(id: string, changes: Partial<Outreach>) {
    setOutreach((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...changes, updatedAt: new Date().toISOString() } : item,
      ),
    );
  }

  function openTestEmail(item: Outreach) {
    if (!emailIsConfirmed) return;
    const recipient = profile.email.trim();
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(item.subject)}&body=${encodeURIComponent(item.body)}`;
    window.open(mailto, "_blank", "noopener,noreferrer");
  }

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileSaved(true);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark">f</span>
          <span>founderloop</span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={page === "discover" ? "nav-item active" : "nav-item"} onClick={() => setPage("discover")}>
            <span className="nav-icon">⌕</span> Discover
            <span className="nav-count">{startups.length}</span>
          </button>
          <button className={page === "outreach" ? "nav-item active" : "nav-item"} onClick={() => setPage("outreach")}>
            <span className="nav-icon">↗</span> Outreach
            <span className="nav-count">{outreach.length}</span>
          </button>
          <button className={`nav-item nav-profile${page === "profile" ? " active" : ""}`} onClick={() => setPage("profile")}>
            <span className="nav-icon">◉</span> Profile
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-note">
            <span className="privacy-icon">◈</span>
            <div><strong>Your workspace, your data</strong><small>Saved only in this browser.</small></div>
          </div>
          <button className={page === "profile" ? "profile-switch active" : "profile-switch"} onClick={() => setPage("profile")}>
            <span className="avatar">{profile.name.trim().charAt(0).toUpperCase() || "Y"}</span>
            <span className="profile-switch-copy"><strong>{profile.name || "Your profile"}</strong><small>Personal profile</small></span>
            <span className="more-icon">···</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>{pageTitle(page)}</strong></div>
          <span className="demo-pill"><span /> DEMO MODE</span>
        </header>
        {storageWarning && <div className="storage-warning" role="status">{storageWarning}</div>}

        {page === "profile" && (
          <section className="page-wrap profile-page">
            <div className="page-heading">
              <div><p className="eyebrow">YOUR STORY, YOUR WORDS</p><h1>Build your profile</h1><p className="page-subtitle">A little context helps us find the right founders and make an honest introduction.</p></div>
            </div>
            <form className="profile-form" onSubmit={submitProfile}>
              <div className="form-section-title"><span className="section-number">01</span><div><h2>About you</h2><p>Keep it specific, and only include claims you can stand behind.</p></div></div>
              <div className="form-grid">
                <label className="field"><span>Your name</span><input value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} required placeholder="e.g. Alex Morgan" /></label>
                <label className="field"><span>Your email <em>for test sends only</em></span><input type="email" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} placeholder="you@yourdomain.com" /><small>Never used as a founder's email. It is the only recipient this demo can open.</small><span className="confirm-email"><input type="checkbox" checked={profile.confirmTestEmail} onChange={(event) => updateProfile("confirmTestEmail", event.target.checked)} disabled={!profile.email} /> I confirm this is my own email address.</span></label>
                <label className="field full"><span>Role you’re looking for</span><input value={profile.role} onChange={(event) => updateProfile("role", event.target.value)} placeholder="e.g. Full-stack engineer" /></label>
                <label className="field full"><span>Your background</span><textarea rows={4} value={profile.background} onChange={(event) => updateProfile("background", event.target.value)} placeholder="What have you built? What do you hope to contribute?" /><small>This text can appear in your draft. Avoid private information.</small></label>
                <label className="field"><span>Skills <em>comma-separated</em></span><input value={profile.skills} onChange={(event) => updateProfile("skills", event.target.value)} placeholder="React, Python, product design" /></label>
                <label className="field"><span>Interests <em>comma-separated</em></span><input value={profile.interests} onChange={(event) => updateProfile("interests", event.target.value)} placeholder="AI, climate, health" /></label>
              </div>
              <div className="form-footer"><span className="form-footnote">Your profile stays in local browser storage on this device.</span><button className="button primary" type="submit">{profileSaved ? "Saved ✓" : "Save profile"} <span>→</span></button></div>
            </form>
            <div className="profile-tip"><span>✳</span><div><strong>Good outreach starts with good evidence.</strong><p>Only skills and experiences you enter here are used to describe you. The demo never invents qualifications.</p></div></div>
          </section>
        )}

        {page === "discover" && (
          <section className="page-wrap discover-page">
            <div className="page-heading discover-heading">
              <div><p className="eyebrow">A BETTER FIRST HELLO</p><h1>Find your next team<span className="heading-period">.</span></h1><p className="page-subtitle">Explore a hand-picked sample of Indian startups. Every match comes with a reason.</p></div>
              <button className="button quiet" onClick={() => setPage("profile")}><span className="button-icon">＋</span> Edit your profile</button>
            </div>
            <div className="metric-row">
              <div className="metric-card"><span className="metric-icon green">✳</span><div><strong>{startups.length}</strong><span>STARTUPS IN SAMPLE</span></div></div>
              <div className="metric-card"><span className="metric-icon lilac">↗</span><div><strong>{outreach.length}</strong><span>OUTREACH DRAFTS</span></div></div>
              <div className="metric-card"><span className="metric-icon peach">◎</span><div><strong>{outreach.filter((item) => item.status === "Reply received").length}</strong><span>REPLIES LOGGED</span></div></div>
            </div>
            <div className="discover-layout">
              <div className="results-column">
                <div className="results-toolbar"><div><h2>Recommended founders</h2><span className="results-subtitle">Ranked by overlap with your profile</span></div><div className="filters"><label className="search-box"><span>⌕</span><input aria-label="Search startups" placeholder="Search founders or startups" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filter by sector" value={sector} onChange={(event) => setSector(event.target.value)}>{sectors.map((item) => <option key={item}>{item}</option>)}</select></div></div>
                <div className="founder-list">
                  {filteredStartups.map((startup) => {
                    const score = rankFor(profile, startup);
                    const matchTags = matchesFor(profile, startup).slice(0, 2);
                    return (
                      <article key={startup.id} className={selectedId === startup.id ? "founder-card selected" : "founder-card"} onClick={() => setSelectedId(startup.id)}>
                        <div className={`company-avatar company-${startup.id}`}>{startup.name.charAt(0)}</div>
                        <div className="founder-main"><div className="founder-name-row"><h3>{startup.founders[0]}</h3>                        <span className="match-score">{score > 0 ? `${score} pts` : "Explore"}</span></div><p>{startup.founderTitle} · {startup.name}</p><div className="founder-tags"><span className="tag">{startup.sector}</span>{matchTags.map((tag) => <span className="tag match-tag" key={tag}>{tag}</span>)}</div></div>
                        <button className="card-arrow" aria-label={`View ${startup.name}`} onClick={(event) => { event.stopPropagation(); setSelectedId(startup.id); }}>↗</button>
                      </article>
                    );
                  })}
                  {filteredStartups.length === 0 && <div className="empty-state"><span>⌕</span><strong>No founders match these filters.</strong><p>Try a different search or sector.</p></div>}
                </div>
                <p className="list-footnote"><span>ⓘ</span> A small, manually sourced sample. Founder emails are intentionally not collected.</p>
              </div>
              <aside className="detail-card">
                <div className="detail-topline"><span>FOUNDER PROFILE</span><span className="detail-menu">···</span></div>
                <div className={`detail-avatar company-${selectedStartup.id}`}>{selectedStartup.name.charAt(0)}</div>
                <h2>{selectedStartup.founders[0]}</h2><p className="detail-role">{selectedStartup.founderTitle} · {selectedStartup.name}</p>
                {selectedStartup.founders.length > 1 && <div className="cofounders"><span>Co-founder</span><strong>{selectedStartup.founders.slice(1).join(", ")}</strong></div>}
                <div className="detail-divider" />
                <div className="detail-section"><span className="detail-label">ABOUT {selectedStartup.name.toUpperCase()}</span><p>{selectedStartup.description}</p></div>
                <div className="detail-facts"><div><span>LOCATION</span><strong>⌖ {selectedStartup.city}, India</strong></div><div><span>SECTOR</span><strong>◈ {selectedStartup.sector}</strong></div><div><span>WEBSITE</span><strong>{selectedStartup.domain}</strong></div></div>
                <div className="match-reason"><span className="sparkle">✳</span><div><strong>Why this could be a fit</strong><p>{reasonFor(profile, selectedStartup)}</p></div></div>
                <a className="source-link" href={selectedStartup.source} target="_blank" rel="noreferrer">Source: {selectedStartup.sourceLabel} <span>↗</span></a>
                <button className="button primary full-button" onClick={() => createDraft(selectedStartup)}>Draft an introduction <span>→</span></button>
                <p className="detail-safety">No founder email is stored. You’ll review a draft before any test-send.</p>
              </aside>
            </div>
          </section>
        )}

        {page === "outreach" && (
          <section className="page-wrap outreach-page">
            <div className="page-heading"><div><p className="eyebrow">YOUR NEXT STEP, AT YOUR PACE</p><h1>Outreach</h1><p className="page-subtitle">Review every draft. Nothing goes to a founder from this demo.</p></div></div>
            <div className="safety-banner"><span>ⓘ</span><p><strong>Demo safety:</strong> founders’ email addresses are not collected. The only email action opens a draft addressed to your own profile email. Contact and reply statuses are user-updated; nothing is sent or monitored.</p></div>
            <div className="outreach-layout">
              <div className="outreach-list-panel">
                <div className="panel-heading"><div><h2>Your drafts</h2><span>{outreach.length} saved locally</span></div><span className="panel-count">{outreach.length}</span></div>
                {outreach.length === 0 ? <div className="empty-state compact"><span>↗</span><strong>No drafts yet</strong><p>Pick a founder in Discover to start a thoughtful introduction.</p><button className="text-button" onClick={() => setPage("discover")}>Explore founders →</button></div> : outreach.map((item) => {
                  const company = startups.find((startup) => startup.id === item.startupId);
                  if (!company) return null;
                  return <button key={item.id} className={activeOutreachId === item.id ? "outreach-item active" : "outreach-item"} onClick={() => setActiveOutreachId(item.id)}><span className={`company-avatar small company-${company.id}`}>{company.name.charAt(0)}</span><span className="outreach-item-copy"><strong>{company.founders[0]}</strong><small>{company.name} · {item.status}</small></span><span className={item.status === "Draft" ? "status-dot draft" : item.status === "Test sent to self" ? "status-dot sent" : "status-dot logged"} title={item.status} /></button>;
                })}
              </div>
              <div className="composer-panel">
                {activeOutreach && activeStartup ? (
                  <>
                    <div className="composer-header"><div><span className="composer-label">EMAIL DRAFT</span><h2>To: {activeStartup.founders[0]}</h2><p>{activeStartup.name} · recipient email not collected</p></div><span className={`status-pill ${activeOutreach.status === "Draft" ? "draft" : activeOutreach.status === "Test sent to self" ? "sent" : "logged"}`}>{activeOutreach.status}</span></div>
                    <label className="compose-field status-field"><span>Track outcome <em>updated by you</em></span><select aria-label="Track outcome" value={activeOutreach.status} onChange={(event) => { const status = readOutreachStatus(event.target.value); if (status) updateOutreach(activeOutreach.id, { status }); }}><option>Draft</option><option>Test sent to self</option><option>Contacted outside demo</option><option>Reply received</option></select></label>
                    <label className="compose-field"><span>Subject</span><input value={activeOutreach.subject} onChange={(event) => updateOutreach(activeOutreach.id, { subject: event.target.value })} /></label>
                    <label className="compose-field body-field"><span>Message</span><textarea value={activeOutreach.body} onChange={(event) => updateOutreach(activeOutreach.id, { body: event.target.value })} rows={13} /></label>
                    <p className="grounding-note"><span>✳</span> Company context comes from its linked first-party source. Your profile details are only the facts you entered.</p>
                    <div className="next-step"><label className="compose-field"><span>My next step <em>optional reminder</em></span><input value={activeOutreach.nextStep} onChange={(event) => updateOutreach(activeOutreach.id, { nextStep: event.target.value })} placeholder="e.g. Revisit this draft next Friday" /></label></div>
                    <div className="composer-footer"><span>Saved automatically in this browser</span><div className="composer-actions">{activeOutreach.status === "Draft" ? <button className="button quiet" onClick={() => updateOutreach(activeOutreach.id, { status: "Test sent to self" })} disabled={!emailIsConfirmed} title={emailIsConfirmed ? "Confirm that you sent the test email to yourself" : "Confirm your own email in your profile first"}>I sent a test to myself</button> : <span className="confirmed-status">✓ {activeOutreach.status}</span>}<button className="button primary" onClick={() => openTestEmail(activeOutreach)} disabled={!emailIsConfirmed}>Open test email to me <span>↗</span></button></div></div>
                    {!emailIsConfirmed && <p className="email-hint">Add and confirm your own email in <button className="inline-link" onClick={() => setPage("profile")}>Your profile</button> to enable a self-addressed test.</p>}
                  </>
                ) : <div className="empty-composer"><span className="empty-composer-icon">✳</span><h2>Make it personal.</h2><p>Choose a draft to edit, or find a founder whose work genuinely interests you.</p><button className="button primary" onClick={() => setPage("discover")}>Explore founders <span>→</span></button></div>}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function pageTitle(page: Page): string {
  if (page === "profile") return "Your profile";
  if (page === "outreach") return "Outreach";
  return "Discover";
}

function reasonFor(profile: UserProfile, startup: Startup): string {
  const matches = matchesFor(profile, startup);
  if (matches.length) return `Your profile mentions ${matches.slice(0, 3).join(", ")} — areas relevant to ${startup.name}’s work.`;
  return `Explore ${startup.name}’s work in ${startup.sector.toLowerCase()} and decide whether it connects to your goals.`;
}

export default App;
