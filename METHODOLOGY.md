# FounderLoop — assignment methodology

## Approach

I built a small end-to-end workflow: enter a candidate profile, explore a relevant founder, review the source behind the match, draft and edit an introduction, and keep a manual record of what happens next. The sample profile is fictional and optional. The sample database stays small rather than adding companies without reliable information.

I created a Mapped account and reviewed the landing page and account settings shown in my screenshots. I did not complete its People, Pipeline, Messages, or Meetings walkthrough, so I have not treated those screens as inspected. FounderLoop uses the broad idea of matching and reviewable outreach, but uses its own startup sample and interface.

The application does not send email to founders. Its email actions are only for a test address the user enters and confirms as their own. Email composition, actual sending, and receipt are separate steps; the app never reports delivery automatically.

## Data sourcing

The sample contains five India-based companies and eight named founders: Sarvam AI (Vivek Raghavan and Pratyush Kumar), Skyroot Aerospace (Pawan Kumar Chandana and Naga Bharath Daka), Pixxel (Awais Ahmed and Kshitij Khandelwal), DeHaat (Shashank Kumar), and Niramai (Geetha Manjunath). I chose them to cover applied AI, aerospace, Earth observation and climate, agriculture, and health technology—areas where an engineering candidate might have a specific reason to reach out.

I checked the linked public company pages on 7 December 2026 and kept company facts separate from founder biography fields. The app includes source links and that check date. For example, Sarvam's page describes the founders' work in public digital infrastructure and open-source Indian-language AI; Skyroot's page gives the co-founders' current roles and describes their background as space scientists turned entrepreneurs; Pixxel's team page confirms the founders' names and titles; DeHaat's careers page lists Shashank Kumar as CEO and co-founder; Niramai's founder biography lists Geetha Manjunath's PhD from IISc and earlier work at Xerox and Hewlett Packard Labs.

Where a company page did not support a founder's education or previous jobs, the profile says **“Not available from the linked verified source.”** I have not inferred personal skills or interests from the company's sector. I did not scrape the sites. For a larger database, I would review the Startup India directory and other permitted sources, verify records on first-party company pages, and store provenance and a last-checked date for each fact.

Sources:

- Sarvam AI: <https://www.sarvam.ai/about-us>
- Skyroot Aerospace: <https://www.skyroot.in/about-skyroot>
- Pixxel: <https://www.pixxel.space/team>
- DeHaat company information: <https://agrevolution.in/company>
- DeHaat founder role: <https://agrevolution.in/careers>
- Niramai founder biography: <https://niramai.com/team/geetha-manjunath/>
- Potential directory for future discovery: <https://www.startupindia.gov.in/content/sih/en/search.html?roles=Startup&page=0>

The database contains no founder email addresses.

## Email-finding method

For a real service, I would first check a founder's company-published contact or team page. If only a general company address is available, I would ask the company to route the message rather than guess a person's address. If a third-party finder is allowed by its terms, I would use it to identify a work address from the company domain, keep the source and collection date, and verify before use. I would discard invalid and disposable results, treat catch-all and unknown results as unverified, and honor opt-outs. A valid mailbox is not consent to receive repeated outreach.

**Cost estimate, not a quote:** Hunter's Data Platform pricing page currently lists 1,000 search credits for US$50 and 1,000 verification credits for US$11. If one search credit and one verification credit are used per founder, that is approximately **US$61 per 1,000 founder records**, before taxes, currency conversion, failed searches, retries, or manual work. Prices and credit rules can change; I have not bought credits or run this service on the sample. Check the vendor page before budgeting: <https://help.hunter.io/en/articles/9920427-data-platform-plans-for-api-users>.

I have not found or independently verified a founder email for this sample. No founder was contacted. The app does not collect founder email addresses; its test-email recipient must be entered and confirmed by the user.

## Matching and personalisation

The app uses a deterministic, explainable profile relevance score, not a probability of getting hired. When there is matching profile data, it uses these weights:

- Skills against the company's published technology domains: 40 points.
- Interests and preferred sectors: 25 points.
- Desired role against relevant company domains: 20 points.
- Experience text against known company-domain terms: 10 points.
- Preferred location against the company's listed city: 5 points.

If a profile category is blank or cannot be mapped to known terms, that category is left out of the available points. The remaining earned points are normalized to a 0–100 score, so a score is only comparable when the same kinds of profile information are filled in. The interface shows the factor breakdown and matching terms; sorting uses score, company name, then founder name for stable ties. JavaScript/JS, TypeScript/TS, AI, ML, NLP, climate technology, agritech, and Earth observation use a small controlled synonym map. A real match depends on the available tags and may miss related wording.

Drafts use the current profile, selected founder's first name and role, and the linked company description and sector. The user can choose a professional, friendly, or concise tone, then edit the subject and body. Relevant skills are included only when they overlap the company's listed domains. The copy is produced with code templates, not an LLM; it does not assert that a company is hiring or invent a connection between the candidate and founder. Existing drafts keep a profile snapshot, show a stale-profile warning when the profile changes, and require confirmation before regeneration overwrites edited text.

## Tools and AI used

The application uses React, TypeScript, Vite, CSS, browser `localStorage`, and the browser Clipboard API with a manual-copy fallback. GitHub Copilot helped with development. No paid API, API key, external model, CV parser, or email-sending service is used. Matching and email copy are rule-based; I do not describe them as AI-generated.

I chose not to add CV upload: manual profile entry is supported by the assignment, and reliable private in-browser PDF extraction would add complexity without improving this small prototype.

## Tech stack and architecture

- `src/data.ts` stores five startup records and eight founder records, with separate company and founder source links.
- `src/domain.ts` defines the profile, founder, match, and outreach types; normalizes profile tags; scores matches; generates drafts; validates stored values; and migrates the earlier local data format.
- `src/App.tsx` provides the profile, discovery, founder detail, email editor, Gmail/default-app/copy actions, and outreach tracking.
- `src/styles.css` preserves the FounderLoop visual style and adds layouts for the expanded profile and outreach flow.
- React and TypeScript run through Vite. `npm run build` performs the TypeScript check before building the static app.
- Profile and outreach records are stored in this browser only. There is no backend, account system, mail server, inbox access, or cross-device sync.

For more users, I would first add a small authenticated backend with tenant isolation, access controls, retention and deletion policies, and an audit log. Real email sending would be a separate feature requiring a verified provider, approval at send time, suppression lists, rate limits, bounce handling, and legal review.

## Costs

Running locally requires Node.js and the user's device and internet connection. The app makes no paid API or model calls and has no recurring app-service charge. The project is configured for a static Vercel build (`npm run build`, output folder `dist`); hosting costs depend on the provider's current plan and limits.

The illustrative email-finder and verification estimate is US$61 per 1,000 records under the one-search-plus-one-verification assumption above. It excludes taxes, currency conversion, failed lookups, manual research, re-verification, email delivery, support, and compliance. It is an estimate based on vendor-published credit prices, not an expense incurred for this demo.

## Limitations and trade-offs

- The hand-curated sample has five companies, not broad coverage of Indian startups, and it does not prove that any company is hiring.
- Founder biography detail varies. When the linked source does not establish education or previous work, the app says so rather than filling gaps.
- Matching depends on manually chosen company domains and controlled synonyms. It is not semantic search and is not trained on outcomes.
- The default draft is a template and must be checked for truth and tone before use.
- I have not collected or verified a founder email on a real sample, and have not sent a test email or independently confirmed receipt.
- Gmail Compose requires a signed-in Gmail session. The default email-app option needs a configured handler. The app can only report that a compose page was opened, not whether the user sent or received a message.
- Contact and reply statuses, follow-up dates, and test delivery are user-entered; the app does not send reminders or monitor inboxes.
- Data stays in one browser's `localStorage`, which is not encrypted application storage or a backup. Do not enter sensitive information.
- CSV export intentionally omits the message body and profile, but still includes user-entered subject and notes; store the downloaded file carefully.

## Beyond the product (brownie points)

I would first improve the quality and freshness of the founder records, with a source and last-checked date on every fact, a way to report corrections, and a clear boundary between verified facts and missing information. I would grow the database only when new records meet the same source standard.

I would let candidates tune role, location, sector, and work preferences, and show why each result ranked. I would measure whether users find relevant people and have useful conversations—not how many emails they send.

Before any AI-assisted writing, I would require evidence for each company-specific claim and highlight uncertain facts. The user would still edit and approve every message.

If real outreach were added, I would separate test messages from founder contact, require explicit approval for each send, enforce opt-outs and sending limits, and pause on bounce or complaint signals. I would pilot with a small group first, and add backend, team, and data-refresh infrastructure only when actual usage justified the cost.
