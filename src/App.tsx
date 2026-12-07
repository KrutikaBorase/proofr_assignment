import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { startups } from "./data";
import {
  buildMatchReason,
  countWords,
  emptyProfile,
  generateEmail,
  isProfileSnapshotCurrent,
  loadOutreach,
  loadProfile,
  makeId,
  normalizeListField,
  outreachStatuses,
  profileSnapshot,
  sampleProfile,
  scoreStartup,
} from "./domain";
import type {
  Founder,
  Outreach,
  OutreachStatus,
  Startup,
  TestEmailStatus,
  Tone,
  UserProfile,
} from "./domain";

const emailPattern = /^[^\s@]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
type Page = "discover" | "profile" | "outreach";
type OutreachFilter = "All statuses" | OutreachStatus;

function App() {
  const [initialData] = useState(() => ({
    profile: loadProfile(),
    outreach: loadOutreach(startups),
  }));
  const [profile, setProfile] = useState<UserProfile>(initialData.profile.value);
  const [outreach, setOutreach] = useState<Outreach[]>(initialData.outreach.value);
  const [notice, setNotice] = useState(
    initialData.profile.warning ?? initialData.outreach.warning ?? "",
  );
  const [page, setPage] = useState<Page>("discover");
  const [selectedFounderId, setSelectedFounderId] = useState(startups[0].founders[0].id);
  const [activeOutreachId, setActiveOutreachId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All sectors");
  const [outreachQuery, setOutreachQuery] = useState("");
  const [outreachFilter, setOutreachFilter] = useState<OutreachFilter>("All statuses");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("founderloop.profile.v2", JSON.stringify(profile));
    } catch (error) {
      setNotice(`Could not save your profile in this browser: ${errorMessage(error)}`);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem("founderloop.outreach.v2", JSON.stringify(outreach));
    } catch (error) {
      setNotice(`Could not save your outreach in this browser: ${errorMessage(error)}`);
    }
  }, [outreach]);

  const founderEntries = useMemo(
    () => startups.flatMap((startup) =>
      startup.founders.map((founder) => ({
        startup,
        founder,
        match: scoreStartup(profile, startup),
      })),
    ).sort((left, right) =>
      right.match.score - left.match.score
        || left.startup.name.localeCompare(right.startup.name)
        || left.founder.name.localeCompare(right.founder.name),
    ),
    [profile],
  );
  const sectors = ["All sectors", ...new Set(startups.map((startup) => startup.sector))];
  const filteredFounders = founderEntries.filter(({ startup, founder }) => {
    const matchesQuery = `${startup.name} ${founder.name} ${founder.role} ${startup.sector}`
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase().trim());
    return matchesQuery && (sector === "All sectors" || startup.sector === sector);
  });
  const selectedEntry = founderEntries.find(({ founder }) => founder.id === selectedFounderId) ?? founderEntries[0];
  const activeOutreach = outreach.find((draft) => draft.id === activeOutreachId) ?? null;
  const activeFounderEntry = activeOutreach
    ? findFounder(activeOutreach.founderId)
    : undefined;
  const isProfileReady = Boolean(profile.name.trim() && profile.role.trim());
  const validTestEmail = emailPattern.test(profile.email.trim());
  const draftReady = Boolean(activeOutreach?.subject.trim() && activeOutreach?.body.trim());
  const canUseEmailTools = validTestEmail && profile.confirmTestEmail && draftReady;
  const profileChangedForActiveDraft = activeOutreach
    ? !isProfileSnapshotCurrent(profile, activeOutreach.profileSnapshot)
    : false;

  function updateProfile<K extends keyof UserProfile>(key: K, value: UserProfile[K]) {
    setProfile((current) => ({
      ...current,
      [key]: value,
      isDemo: false,
      ...(key === "email" ? { confirmTestEmail: false } : {}),
    }));
    setProfileSaved(false);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized: UserProfile = {
      ...profile,
      name: profile.name.trim().replace(/\s+/g, " "),
      email: profile.email.trim(),
      role: profile.role.trim().replace(/\s+/g, " "),
      skills: normalizeListField(profile.skills),
      interests: normalizeListField(profile.interests),
      preferredSectors: normalizeListField(profile.preferredSectors),
      preferredLocations: normalizeListField(profile.preferredLocations),
      previousCompanies: normalizeListField(profile.previousCompanies),
    };
    if (!normalized.name || !normalized.role) {
      setNotice("Add your name and desired role before saving.");
      return;
    }
    if (normalized.email && !emailPattern.test(normalized.email)) {
      setNotice("Enter a valid email address, or leave the optional test-email field blank.");
      return;
    }
    setProfile(normalized);
    setProfileSaved(true);
    setNotice("Profile saved on this browser.");
  }

  function applySampleProfile() {
    if (profile.name || profile.skills || profile.interests) {
      const replace = window.confirm("Replace your current profile with fictional sample data? Your email address will be cleared.");
      if (!replace) return;
    }
    setProfile(sampleProfile);
    setProfileSaved(true);
    setNotice("Fictional sample profile loaded. Add your own details before using real drafts.");
  }

  function createOrOpenDraft(startup: Startup, founder: Founder) {
    if (!isProfileReady) {
      setNotice("Add your name and desired role in Your profile before creating a draft.");
      setPage("profile");
      return;
    }
    const existing = outreach.find((draft) => draft.founderId === founder.id);
    if (existing) {
      setActiveOutreachId(existing.id);
      setPage("outreach");
      setNotice("Opened your existing draft for this founder. No duplicate was created.");
      return;
    }
    const generated = generateEmail(profile, startup, founder, "Professional");
    const draft: Outreach = {
      id: makeId(),
      founderId: founder.id,
      startupId: startup.id,
      subject: generated.subject,
      body: generated.body,
      tone: "Professional",
      outreachStatus: "Draft",
      testEmailStatus: "Not tested",
      notes: "",
      followUpDate: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      manuallyEdited: false,
      profileSnapshot: profileSnapshot(profile),
    };
    setOutreach((current) => [draft, ...current]);
    setActiveOutreachId(draft.id);
    setPage("outreach");
    setNotice("Draft created from your current profile. Review every detail before use.");
  }

  function updateDraft(id: string, changes: Partial<Outreach>, contentEdit = false) {
    setOutreach((current) => current.map((draft) =>
      draft.id === id
        ? {
          ...draft,
          ...changes,
          manuallyEdited: contentEdit ? true : draft.manuallyEdited,
          updatedAt: new Date().toISOString(),
        }
        : draft,
    ));
  }

  function regenerateDraft(draft: Outreach) {
    if (draft.manuallyEdited) {
      const confirmed = window.confirm("This draft has been edited. Replace the subject and message with a fresh draft based on your current profile?");
      if (!confirmed) return;
    }
    const entry = findFounder(draft.founderId);
    if (!entry || !isProfileReady) {
      setNotice("Add your name and desired role before regenerating this draft.");
      return;
    }
    const generated = generateEmail(profile, entry.startup, entry.founder, draft.tone);
    updateDraft(draft.id, {
      subject: generated.subject,
      body: generated.body,
      profileSnapshot: profileSnapshot(profile),
      manuallyEdited: false,
    });
    setNotice("Draft regenerated from your current profile.");
  }

  function gmailComposeUrl(draft: Outreach): string {
    const params = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: profile.email.trim(),
      su: draft.subject,
      body: draft.body,
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  function openGmail(draft: Outreach) {
    if (!canUseEmailTools) {
      setNotice("Confirm your own email and add a subject and message before opening a test email.");
      return;
    }
    const popup = window.open(gmailComposeUrl(draft), "_blank");
    if (!popup) {
      setNotice("Your browser blocked the new tab. Use the direct Gmail link below or allow pop-ups for this site.");
      return;
    }
    popup.opener = null;
    updateDraft(draft.id, { testEmailStatus: "Compose opened" });
    setNotice("Gmail Compose opened. Review the recipient and message there; nothing has been sent.");
  }

  function openDefaultEmailApp(draft: Outreach) {
    if (!canUseEmailTools) return;
    const params = new URLSearchParams({ subject: draft.subject, body: draft.body });
    window.location.href = `mailto:${encodeURIComponent(profile.email.trim())}?${params.toString()}`;
    updateDraft(draft.id, { testEmailStatus: "Compose opened" });
    setNotice("Your default email app should open. If nothing happens, configure an email app or use Gmail.");
  }

  async function copyToClipboard(text: string, label: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        copyWithFallback(text);
      }
      setNotice(`${label} copied to clipboard.`);
    } catch (error) {
      try {
        copyWithFallback(text);
        setNotice(`${label} copied using the browser fallback.`);
      } catch {
        setNotice(`Could not copy ${label.toLocaleLowerCase()}: ${errorMessage(error)}. Select and copy the text manually.`);
      }
    }
  }

  function markTestStatus(draft: Outreach, status: TestEmailStatus) {
    updateDraft(draft.id, { testEmailStatus: status });
    setNotice(`Test status updated: ${status}. This is your manual confirmation; the app did not send or receive email.`);
  }

  function deleteDraft(draft: Outreach) {
    if (!window.confirm(`Delete the saved draft for ${findFounder(draft.founderId)?.founder.name ?? "this founder"}?`)) return;
    setOutreach((current) => current.filter((item) => item.id !== draft.id));
    setActiveOutreachId(null);
    setNotice("Draft deleted.");
  }

  function resetWorkspace() {
    if (!window.confirm("Clear the profile and all outreach drafts saved in this browser? This cannot be undone.")) return;
    setProfile(emptyProfile);
    setOutreach([]);
    setActiveOutreachId(null);
    setSelectedFounderId(startups[0].founders[0].id);
    setPage("discover");
    setProfileSaved(false);
    setNotice("Local profile and outreach data cleared.");
  }

  const filteredOutreach = useMemo(() => outreach
    .filter((draft) => {
      const entry = findFounder(draft.founderId);
      const text = `${entry?.founder.name ?? ""} ${entry?.startup.name ?? ""} ${draft.subject} ${draft.notes}`.toLocaleLowerCase();
      const matchesQuery = text.includes(outreachQuery.trim().toLocaleLowerCase());
      return matchesQuery && (outreachFilter === "All statuses" || draft.outreachStatus === outreachFilter);
    })
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)), [outreach, outreachFilter, outreachQuery]);

  function exportOutreach() {
    if (!filteredOutreach.length) {
      setNotice("There are no outreach records in the current view to export.");
      return;
    }
    const header = ["Company", "Founder", "Outreach status", "Test email status", "Subject", "Notes", "Follow-up date", "Created", "Updated"];
    const rows = filteredOutreach.map((draft) => {
      const entry = findFounder(draft.founderId);
      return [
        entry?.startup.name ?? "",
        entry?.founder.name ?? "",
        draft.outreachStatus,
        draft.testEmailStatus,
        draft.subject,
        draft.notes,
        draft.followUpDate,
        draft.createdAt,
        draft.updatedAt,
      ];
    });
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `founderloop-outreach-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Outreach CSV exported. It contains statuses and notes, not your profile or full email body.");
  }

  function saveProfileClick(event: FormEvent<HTMLFormElement>) {
    saveProfile(event);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark">f</span><span>founderloop</span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={page === "discover" ? "nav-item active" : "nav-item"} onClick={() => setPage("discover")}><span className="nav-icon">⌕</span> Discover <span className="nav-count">{startups.length}</span></button>
          <button className={page === "outreach" ? "nav-item active" : "nav-item"} onClick={() => setPage("outreach")}><span className="nav-icon">↗</span> Outreach <span className="nav-count">{outreach.length}</span></button>
          <button className={`nav-item nav-profile${page === "profile" ? " active" : ""}`} onClick={() => setPage("profile")}><span className="nav-icon">◉</span> Profile</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-note"><span className="privacy-icon">◈</span><div><strong>Your workspace, your data</strong><small>Saved only in this browser.</small></div></div>
          <button className={page === "profile" ? "profile-switch active" : "profile-switch"} onClick={() => setPage("profile")}><span className="avatar">{profile.name.trim().charAt(0).toUpperCase() || "?"}</span><span className="profile-switch-copy"><strong>{profile.name || "Your profile"}</strong><small>{profile.isDemo ? "Fictional sample profile" : "Personal profile"}</small></span><span className="more-icon">···</span></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>{pageTitle(page)}</strong></div><span className="demo-pill"><span /> LOCAL DEMO</span></header>
        {notice && <div className="app-notice" role="status" aria-live="polite"><span>{notice}</span><button aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button></div>}

        {page === "profile" && (
          <section className="page-wrap profile-page">
            <div className="page-heading"><div><p className="eyebrow">YOUR STORY, YOUR WORDS</p><h1>Build your profile</h1><p className="page-subtitle">Add only details you can stand behind. They stay in this browser.</p></div><button className="button quiet" type="button" onClick={applySampleProfile}>Load fictional sample profile</button></div>
            {profile.isDemo && <div className="sample-profile-note"><strong>Fictional sample profile</strong><span>Jordan Lee is made-up demo data. Replace it with your own details before using a draft.</span></div>}
            <form className="profile-form" onSubmit={saveProfileClick}>
              <div className="form-section-title"><span className="section-number">01</span><div><h2>About you</h2><p>Your name and target role are required to create a draft.</p></div></div>
              <div className="form-grid">
                <label className="field"><span>Full name</span><input autoComplete="name" maxLength={100} value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} required placeholder="e.g. Jordan Lee" /></label>
                <label className="field"><span>Personal email <em>optional, for self-test only</em></span><input autoComplete="email" type="email" value={profile.email} onChange={(event) => updateProfile("email", event.target.value)} placeholder="you@example.com" aria-describedby="test-email-help" /><small id="test-email-help">This address is never used as a founder’s address. Changing it clears your ownership confirmation.</small><span className="confirm-email"><input id="email-owner-confirm" type="checkbox" checked={profile.confirmTestEmail} onChange={(event) => updateProfile("confirmTestEmail", event.target.checked)} disabled={!validTestEmail} /><label htmlFor="email-owner-confirm">I confirm this is my own email address.</label></span></label>
                <label className="field"><span>Desired role</span><input maxLength={120} value={profile.role} onChange={(event) => updateProfile("role", event.target.value)} required placeholder="e.g. Full-stack engineer" /></label>
                <label className="field"><span>Education</span><input maxLength={200} value={profile.education} onChange={(event) => updateProfile("education", event.target.value)} placeholder="Degree, institution, year (optional)" /></label>
                <label className="field"><span>Previous companies or internships</span><input maxLength={300} value={profile.previousCompanies} onChange={(event) => updateProfile("previousCompanies", event.target.value)} placeholder="Company names, separated by commas" /></label>
                <label className="field"><span>Technical skills</span><input maxLength={500} value={profile.skills} onChange={(event) => updateProfile("skills", event.target.value)} placeholder="React, Python, data analysis" /><small>Separate items with commas. Duplicate tags are removed when saved.</small></label>
                <label className="field full"><span>Relevant experience</span><textarea rows={3} maxLength={1000} value={profile.experience} onChange={(event) => updateProfile("experience", event.target.value)} placeholder="Describe a relevant project, internship or responsibility." /></label>
                <label className="field full"><span>Short introduction</span><textarea rows={3} maxLength={500} value={profile.introduction} onChange={(event) => updateProfile("introduction", event.target.value)} placeholder="A short, factual introduction in your own words." /></label>
                <label className="field"><span>Professional interests</span><input maxLength={300} value={profile.interests} onChange={(event) => updateProfile("interests", event.target.value)} placeholder="Applied AI, climate technology" /></label>
                <label className="field"><span>Preferred sectors</span><input maxLength={300} value={profile.preferredSectors} onChange={(event) => updateProfile("preferredSectors", event.target.value)} placeholder="Healthtech, agritech" /></label>
                <label className="field"><span>Preferred locations</span><input maxLength={200} value={profile.preferredLocations} onChange={(event) => updateProfile("preferredLocations", event.target.value)} placeholder="Bengaluru, remote" /></label>
                <label className="field"><span>GitHub URL <em>optional</em></span><input type="url" value={profile.github} onChange={(event) => updateProfile("github", event.target.value)} placeholder="https://github.com/you" /></label>
                <label className="field"><span>LinkedIn URL <em>optional</em></span><input type="url" value={profile.linkedin} onChange={(event) => updateProfile("linkedin", event.target.value)} placeholder="https://linkedin.com/in/you" /></label>
                <label className="field"><span>Portfolio URL <em>optional</em></span><input type="url" value={profile.portfolio} onChange={(event) => updateProfile("portfolio", event.target.value)} placeholder="https://your-site.example" /></label>
              </div>
              <div className="form-footer"><span className="form-footnote">Saved locally on this device. No CV upload or external profile lookup.</span><button className="button primary" type="submit">{profileSaved ? "Profile saved ✓" : "Save profile"} <span>→</span></button></div>
            </form>
            <div className="profile-tip"><span>✳</span><div><strong>Good outreach starts with good evidence.</strong><p>Only information you enter is used to describe you. The demo doesn’t invent qualifications.</p></div></div>
            <div className="reset-panel"><div><strong>Reset this browser’s demo data</strong><p>Clear the saved profile and all drafts from this browser.</p></div><button className="button quiet danger-button" type="button" onClick={resetWorkspace}>Reset local data</button></div>
          </section>
        )}

        {page === "discover" && selectedEntry && (
          <section className="page-wrap discover-page">
            <div className="page-heading discover-heading"><div><p className="eyebrow">A BETTER FIRST HELLO</p><h1>Find your next team<span className="heading-period">.</span></h1><p className="page-subtitle">Explore a hand-picked sample of Indian startups. Every match comes with a reason.</p></div><button className="button quiet" onClick={() => setPage("profile")}><span className="button-icon">＋</span> Edit your profile</button></div>
            {!isProfileReady && <div className="onboarding-card"><div><p className="eyebrow">GET STARTED</p><strong>Try FounderLoop in a few steps</strong><p>1. Add your profile · 2. Explore founders · 3. Review a sourced profile · 4. Edit a draft · 5. Open a self-test email · 6. Track outcomes manually.</p></div><button className="button primary" onClick={applySampleProfile}>Try fictional sample <span>→</span></button></div>}
            <div className="metric-row">
              <div className="metric-card"><span className="metric-icon green">✳</span><div><strong>{startups.length}</strong><span>STARTUPS IN SAMPLE</span></div></div>
              <div className="metric-card"><span className="metric-icon lilac">↗</span><div><strong>{outreach.filter((draft) => !["Closed", "Replied"].includes(draft.outreachStatus)).length}</strong><span>OPEN OUTREACH RECORDS</span></div></div>
              <div className="metric-card"><span className="metric-icon peach">◎</span><div><strong>{outreach.filter((draft) => draft.outreachStatus === "Replied").length}</strong><span>REPLIES LOGGED BY YOU</span></div></div>
            </div>
            <div className="discover-layout">
              <div className="results-column">
                <div className="results-toolbar"><div><h2>Recommended founders</h2><span className="results-subtitle">Profile relevance score, not a hiring probability</span></div><div className="filters"><label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search founders or startups" placeholder="Search founders or startups" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Filter by sector" value={sector} onChange={(event) => setSector(event.target.value)}>{sectors.map((item) => <option key={item}>{item}</option>)}</select></div></div>
                <div className="founder-list">
                  {filteredFounders.map(({ startup, founder, match }) => (
                    <button type="button" key={founder.id} className={selectedFounderId === founder.id ? "founder-card selected" : "founder-card"} onClick={() => setSelectedFounderId(founder.id)}>
                      <span className={`company-avatar company-${startup.id}`} aria-hidden="true">{startup.name.charAt(0)}</span>
                      <span className="founder-main"><span className="founder-name-row"><strong>{founder.name}</strong><span className="match-score">{match.availablePoints ? `${match.score}/100` : "Add profile"}</span></span><span className="founder-main-sub">{founder.role} · {startup.name}</span><span className="founder-tags"><span className="tag">{startup.sector}</span>{match.matchedTerms.slice(0, 2).map((tag) => <span className="tag match-tag" key={tag}>{tag}</span>)}</span></span>
                      <span className="card-arrow" aria-hidden="true">↗</span>
                    </button>
                  ))}
                  {filteredFounders.length === 0 && <div className="empty-state"><span>⌕</span><strong>No founders match these filters.</strong><p>Try a different search or sector.</p></div>}
                </div>
                <p className="list-footnote"><span>ⓘ</span> Five companies, manually selected and source-linked. No founder email addresses are stored.</p>
              </div>
              <aside className="detail-card" aria-label={`Profile for ${selectedEntry.founder.name}`}>
                <div className="detail-topline"><span>FOUNDER PROFILE</span><span className="verified-date">Sources checked {selectedEntry.startup.verifiedOn}</span></div>
                <div className={`detail-avatar company-${selectedEntry.startup.id}`} aria-hidden="true">{selectedEntry.startup.name.charAt(0)}</div>
                <h2>{selectedEntry.founder.name}</h2><p className="detail-role">{selectedEntry.founder.role} · {selectedEntry.startup.name}</p>
                <div className="detail-divider" />
                <div className="detail-section"><span className="detail-label">ABOUT {selectedEntry.startup.name.toUpperCase()}</span><p>{selectedEntry.startup.description}</p></div>
                <div className="detail-facts"><div><span>LOCATION</span><strong>⌖ {selectedEntry.startup.city}, India</strong></div><div><span>SECTOR</span><strong>◈ {selectedEntry.startup.sector}</strong></div><div><span>WEBSITE</span><a href={selectedEntry.startup.website} target="_blank" rel="noreferrer">{selectedEntry.startup.website.replace(/^https:\/\//, "")} ↗</a></div></div>
                <div className="founder-bio-section"><span className="detail-label">FOUNDER BACKGROUND</span><p>{selectedEntry.founder.background ?? "Not available from the linked verified source."}</p></div>
                <div className="founder-bio-section"><span className="detail-label">PREVIOUS EXPERIENCE</span>{selectedEntry.founder.previousExperience.length ? <ul>{selectedEntry.founder.previousExperience.map((item) => <li key={item}>{item}</li>)}</ul> : <p>Not available from the linked verified source.</p>}</div>
                <div className="founder-bio-section"><span className="detail-label">EDUCATION</span><p>{selectedEntry.founder.education ?? "Not available from the linked verified source."}</p></div>
                <div className="detail-section"><span className="detail-label">COMPANY TECHNOLOGY DOMAINS</span><div className="domain-tags">{selectedEntry.startup.domains.map((domain) => <span className="tag" key={domain}>{domain}</span>)}</div></div>
                <div className="match-reason"><span className="sparkle">✳</span><div><strong>Why this profile may be relevant</strong><p>{buildMatchReason(selectedEntry.match)}</p>{selectedEntry.match.factors.map((factor) => <div className="factor-row" key={factor.label}><span>{factor.label}</span><strong>{factor.earned}/{factor.points}</strong></div>)}</div></div>
                <a className="source-link" href={selectedEntry.founder.source} target="_blank" rel="noreferrer">Founder source: {selectedEntry.founder.sourceLabel} <span>↗</span></a>
                <a className="source-link" href={selectedEntry.startup.companySource} target="_blank" rel="noreferrer">Company source: {selectedEntry.startup.companySourceLabel} <span>↗</span></a>
                <button className="button primary full-button" onClick={() => createOrOpenDraft(selectedEntry.startup, selectedEntry.founder)} disabled={!isProfileReady}>Draft an introduction <span>→</span></button>
                {!isProfileReady && <p className="detail-safety">Add your name and target role before drafting.</p>}
                <p className="detail-safety">No founder contact information is stored. Nothing is sent to founders.</p>
              </aside>
            </div>
          </section>
        )}

        {page === "outreach" && (
          <section className="page-wrap outreach-page">
            <div className="page-heading"><div><p className="eyebrow">YOUR NEXT STEP, AT YOUR PACE</p><h1>Outreach</h1><p className="page-subtitle">Review every draft. Contact and reply statuses are entered by you.</p></div></div>
            <div className="safety-banner"><span aria-hidden="true">ⓘ</span><p><strong>Safe test mode:</strong> test-email actions use only your confirmed email. Nothing is sent automatically, and the app never emails founders.</p></div>
            <div className="outreach-toolbar"><label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search outreach" placeholder="Search founder, company, subject or note" value={outreachQuery} onChange={(event) => setOutreachQuery(event.target.value)} /></label><select aria-label="Filter outreach by status" value={outreachFilter} onChange={(event) => setOutreachFilter(event.target.value as OutreachFilter)}><option>All statuses</option>{outreachStatuses.map((status) => <option key={status}>{status}</option>)}</select><button className="button quiet" onClick={exportOutreach}>Export CSV</button></div>
            <div className="outreach-layout">
              <div className="outreach-list-panel">
                <div className="panel-heading"><div><h2>Outreach records</h2><span>{filteredOutreach.length} shown · most recently updated first</span></div><span className="panel-count">{outreach.length}</span></div>
                {filteredOutreach.length === 0 ? <div className="empty-state compact"><span>↗</span><strong>{outreach.length ? "No records match" : "No drafts yet"}</strong><p>{outreach.length ? "Change your search or status filter." : "Choose a founder in Discover to start an introduction."}</p>{!outreach.length && <button className="text-button" onClick={() => setPage("discover")}>Explore founders →</button>}</div> : filteredOutreach.map((draft) => {
                  const entry = findFounder(draft.founderId);
                  if (!entry) return null;
                  return <button type="button" key={draft.id} className={activeOutreachId === draft.id ? "outreach-item active" : "outreach-item"} onClick={() => setActiveOutreachId(draft.id)}><span className={`company-avatar small company-${entry.startup.id}`} aria-hidden="true">{entry.startup.name.charAt(0)}</span><span className="outreach-item-copy"><strong>{entry.founder.name}</strong><small>{entry.startup.name} · {draft.outreachStatus}</small></span><span className={`status-dot ${statusClass(draft.outreachStatus)}`} title={draft.outreachStatus} /></button>;
                })}
              </div>
              <div className="composer-panel">
                {activeOutreach && activeFounderEntry ? (
                  <>
                    <div className="composer-header"><div><span className="composer-label">EDITABLE EMAIL DRAFT</span><h2>To: {activeFounderEntry.founder.name}</h2><p>{activeFounderEntry.startup.name} · founder email not collected</p></div><span className={`status-pill ${statusClass(activeOutreach.outreachStatus)}`}>{activeOutreach.outreachStatus}</span></div>
                    {profileChangedForActiveDraft && <div className="stale-draft-warning" role="alert"><strong>This draft may use an older profile.</strong><span>Regenerate it to use your current name, role and experience. Manual edits are protected by a confirmation.</span></div>}
                    <div className="draft-action-row"><label className="compose-field"><span>Outreach status <em>manual tracking</em></span><select aria-label="Outreach status" value={activeOutreach.outreachStatus} onChange={(event) => updateDraft(activeOutreach.id, { outreachStatus: event.target.value as OutreachStatus })}>{outreachStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><label className="compose-field"><span>Email tone</span><select aria-label="Email tone" value={activeOutreach.tone} onChange={(event) => updateDraft(activeOutreach.id, { tone: event.target.value as Tone })}><option>Professional</option><option>Friendly</option><option>Concise</option></select></label><button className="button quiet" onClick={() => regenerateDraft(activeOutreach)}>Regenerate draft</button><button className="button quiet danger-button" onClick={() => deleteDraft(activeOutreach)}>Delete</button></div>
                    <label className="compose-field"><span>Subject</span><input maxLength={200} value={activeOutreach.subject} onChange={(event) => updateDraft(activeOutreach.id, { subject: event.target.value }, true)} aria-invalid={!activeOutreach.subject.trim()} /></label>
                    <label className="compose-field body-field"><span>Message <em>{countWords(activeOutreach.body)} words</em></span><textarea maxLength={5000} value={activeOutreach.body} onChange={(event) => updateDraft(activeOutreach.id, { body: event.target.value }, true)} rows={12} aria-invalid={!activeOutreach.body.trim()} /></label>
                    <p className="grounding-note"><span>✳</span> Personal details come from your profile; company facts come from the linked source. Read and edit the message before using it.</p>
                    <div className="compose-tools"><button className="button quiet" onClick={() => void copyToClipboard(activeOutreach.subject, "Subject")}>Copy subject</button><button className="button quiet" onClick={() => void copyToClipboard(activeOutreach.body, "Message")}>Copy message</button><button className="button quiet" disabled={!canUseEmailTools} title={!canUseEmailTools ? "Confirm your own email and complete the subject and message first." : ""} onClick={() => void copyToClipboard(completeEmailText(activeOutreach, profile.email), "Complete email")}>Copy complete email</button></div>
                    <div className="next-step-fields"><label className="compose-field"><span>Notes <em>saved locally</em></span><textarea rows={2} maxLength={1000} value={activeOutreach.notes} onChange={(event) => updateDraft(activeOutreach.id, { notes: event.target.value })} placeholder="What should you remember about this outreach?" /></label><label className="compose-field"><span>Follow-up date <em>reminder only; no notification is sent</em></span><input type="date" value={activeOutreach.followUpDate} onChange={(event) => updateDraft(activeOutreach.id, { followUpDate: event.target.value })} /></label></div>
                    <div className="test-status-panel"><div><strong>Self-test status</strong><span>{activeOutreach.testEmailStatus}</span><small>Opening a compose window is not the same as sending or receiving an email.</small></div><div className="test-confirm-actions"><button className="button quiet" disabled={!canUseEmailTools} onClick={() => markTestStatus(activeOutreach, "Sent (user confirmed)")}>I sent the test to myself</button><button className="button quiet" disabled={activeOutreach.testEmailStatus !== "Sent (user confirmed)"} onClick={() => markTestStatus(activeOutreach, "Received (user confirmed)")}>I received the test</button></div></div>
                    <p className="test-explainer">This demo opens a prefilled email addressed only to your own confirmed email address. Nothing is sent automatically.</p>
                    <div className="composer-actions email-actions">
                      <button className="button primary" disabled={!canUseEmailTools} onClick={() => openGmail(activeOutreach)}>Open in Gmail <span>↗</span></button>
                      <button className="button quiet" disabled={!canUseEmailTools} onClick={() => openDefaultEmailApp(activeOutreach)}>Open in email app <span>↗</span></button>
                      {canUseEmailTools && <a className="direct-gmail-link" href={gmailComposeUrl(activeOutreach)} target="_blank" rel="noreferrer" onClick={() => updateDraft(activeOutreach.id, { testEmailStatus: "Compose opened" })}>If pop-ups are blocked, open Gmail Compose directly ↗</a>}
                    </div>
                    {!canUseEmailTools && <p className="email-hint">{emailValidationMessage(profile, activeOutreach)}</p>}
                    <p className="privacy-caption">Your draft, profile and email address are stored only in this browser. The app does not check delivery or read your inbox.</p>
                  </>
                ) : <div className="empty-composer"><span className="empty-composer-icon">✳</span><h2>Make it personal.</h2><p>Choose a saved draft, or find a founder whose company work genuinely interests you.</p><button className="button primary" onClick={() => setPage("discover")}>Explore founders <span>→</span></button></div>}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function findFounder(founderId: string): { founder: Founder; startup: Startup } | undefined {
  for (const startup of startups) {
    const founder = startup.founders.find((item) => item.id === founderId);
    if (founder) return { founder, startup };
  }
  return undefined;
}

function completeEmailText(draft: Outreach, recipient: string): string {
  return `To: ${recipient.trim()}\nSubject: ${draft.subject}\n\n${draft.body}`;
}

function copyWithFallback(value: string) {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) throw new Error("Clipboard access was denied");
}

function csvCell(value: string): string {
  const safe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function statusClass(status: OutreachStatus): string {
  if (status === "Draft") return "draft";
  if (status === "Ready to send") return "ready";
  if (status === "Contacted") return "contacted";
  if (status === "Replied") return "replied";
  if (status === "Follow-up needed") return "follow-up";
  return "closed";
}

function emailValidationMessage(profile: UserProfile, draft: Outreach): string {
  if (!profile.email.trim()) return "Add your own email address in Your profile to enable test-email actions.";
  if (!emailPattern.test(profile.email.trim())) return "Enter a valid email address before testing.";
  if (!profile.confirmTestEmail) return "Confirm that the email address belongs to you.";
  if (!draft.subject.trim()) return "Add a subject before opening or copying the complete test email.";
  if (!draft.body.trim()) return "Add a message before opening or copying the complete test email.";
  return "";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function pageTitle(page: Page): string {
  if (page === "profile") return "Your profile";
  if (page === "outreach") return "Outreach";
  return "Discover";
}

export default App;
