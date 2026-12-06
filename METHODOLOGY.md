# Founderloop — how I approached the assignment

## Approach

I read the brief as a request for a simple path from “here’s my background” to “here’s someone I might want to contact.” The prototype lets you enter a profile, browse a small set of Indian startups, see why one might fit, edit an introduction, and keep a note about what to do next.

I chose a small working sample instead of trying to build a big directory. You can try the full flow without an account or API key. The profile on first load is made-up demo data; replace it before using a draft.

I created a Mapped account and looked at the landing page and account settings shown in my screenshots. The landing page describes outreach for investment banking. In account settings, I saw profile and school-name fields, a matching toggle, and links to start a walkthrough or introduction. The sidebar lists Dashboard, People, Pipeline, Messages, Meetings, and Profile. I have not worked through those sections, so I can’t describe or claim to have tested Mapped’s full flow. I used the broad idea of matching a person to a founder and reviewing a draft, not Mapped’s finance-specific data or screen design: <https://mpped.com/>.

## Data sourcing

The sample has five companies: Sarvam AI, Skyroot Aerospace, Pixxel, DeHaat, and Niramai. I picked them to show a mix of AI, space, agriculture, and health technology. I used company pages for the names and descriptions and linked those sources in the app:

- Sarvam AI — <https://www.sarvam.ai/about-us>
- Skyroot Aerospace — <https://www.skyroot.in/about-skyroot>
- Pixxel — <https://www.pixxel.space/team>
- DeHaat — its careers page lists Shashank Kumar as CEO and co-founder: <https://agrevolution.in/careers>. The company description is based on its company page: <https://agrevolution.in/company>.
- Niramai — <https://niramai.com/niramai-about-us-2/>

I selected these by hand; I did not scrape the sites. This is a small demo list, not a claim that these companies are hiring. For a larger list, I’d start with permitted sources such as the Startup India directory, then check each company against its own current website and keep the source and date with the record: <https://www.startupindia.gov.in/content/sih/en/search.html?roles=Startup&page=0>.

The demo has no founder email addresses. It cannot email founders.

## Email-finding method

For a real product, I’d first check whether a founder’s work email is published on the company’s own contact, team, or press page. If I only found a general company address, I’d ask the company to forward the note rather than guess a personal address. If the company’s terms allow it, I’d use an email-finder service for the company domain, record where and when the result came from, and verify it before anyone used it.

I would treat invalid and disposable addresses as unusable. I’d leave catch-all and unknown results unverified, keep an opt-out list, and avoid sending repeat messages to people who opt out. A verifier can tell you something about an address; it cannot tell you that someone wants to hear from you.

For a rough cost, Hunter’s pricing page lists 1,000 search credits for US$50 and 1,000 verification credits for US$11. If one search and one verification are needed for each founder, that’s about **US$61 for 1,000 founders**, before tax, currency conversion, retries, or manual research. Prices can change, so I’d check the page before budgeting: <https://help.hunter.io/en/articles/9920427-data-platform-plans-for-api-users>.

I haven’t found or verified a founder email for this sample. That is still work to do if the submission needs to demonstrate a real email-finding result. I left addresses out of the app rather than guess them, and I did not contact any founders.

## Matching and personalisation

The match score is a simple points total, not a prediction. The app compares the skills and interests in your profile with tags I assigned to each company: 18 points for a skill match, 14 for an interest match, and 10 for a role/tag match. The profile panel shows the overlap so you can judge it yourself. This approach is easy to understand, but it can miss related terms and does not know whether a company is hiring.

The draft uses your name, role, background, skills, and interests, plus a short company description. It’s a template, not an AI-written email. You can edit it before doing anything with it. The app does not add a founder’s personal history or claim that you have experience you did not enter.

The founder panels are basic: they show a founder’s name and role, a company summary, and a source link. They do not yet give a detailed account of each founder’s earlier jobs or education.

## Tools and AI used

I used React, TypeScript, and Vite to build the app, and GitHub Copilot helped with the coding. Those tools are free/open-source for this use. The running app makes no paid API calls and does not use a language model to rank people or write emails. I used straightforward matching and draft templates instead, so there’s no model cost and no claim that the text was generated by AI.

If I added AI later, I’d first try a model running locally through Ollama and check its license and hardware needs. I’d only let it use facts shown in the app, and I’d keep the draft editable and reviewable. That is a future idea, not something included here.

## Tech stack and architecture

The project is intentionally small:

- `src/data.ts` holds the five source-linked companies.
- `src/App.tsx` handles the profile, matching, drafts, and outreach notes.
- `src/styles.css` contains the layout and responsive styles.
- React and TypeScript build the interface; Vite runs it locally and creates the production build.
- The browser’s `localStorage` keeps your profile and drafts on this device. There’s no server, account, or sync.
- The self-test button opens your own mail app with a message addressed to the email you entered. The app does not send it.

I left out a backend to keep this easy to run without keys or setup. If people actually used it, I’d add accounts and secure storage before collecting more personal information. I’d also put any real sending behind an explicit confirmation, opt-out checks, and sensible sending limits.

## Costs

Running the app locally costs nothing beyond your computer and internet. The app itself uses no paid services or AI API. A static host may have a free tier, but I have not deployed this project.

The rough email research and verification estimate is about **US$61 per 1,000 founders**, based on one Hunter search and one verification credit each. It does not include tax, currency conversion, failed searches, manual cleanup, or sending email. A locally run AI model would avoid a per-request API bill, but it still needs suitable hardware and electricity.

## Limitations and trade-offs

- The list has only five manually selected companies. It is not complete and does not tell you who is hiring.
- The founder profiles are short; they do not include a full work or education history.
- I have not found or verified founder emails on a real sample. The addresses are not in the app.
- The app cannot email founders or read replies. You can change the outreach status yourself, but the app does not know whether a message was sent or answered.
- Matching is based on tags, and the draft is a template. Neither is an AI model.
- The app stores information in this browser only. Don’t enter sensitive personal information.
- I created a Mapped account and reviewed the landing and account-settings screens, but did not complete an end-to-end walkthrough of its people, pipeline, messages, or meetings flows.
- I have not put the app online or published this methodology as a Google Doc. Those are still manual submission steps.

## Beyond the product (brownie points)

If I kept building this, I’d start by improving the information and checking that it stays accurate. Each company and founder record should have a source and a last-checked date, and users should be able to flag mistakes.

I’d let people say what they care about—role, location, company stage, skills, or mission—and show exactly why each person appears in their results. I’d measure whether the recommendations lead to useful conversations, not how many emails the tool can send.

Before using any AI to write drafts, I’d make it point to the source for each company fact and flag anything uncertain. The user should be able to edit every line.

If real outreach were added, I’d first build safeguards: confirm every message, honor opt-outs, limit sending, and pause if messages bounce. I would not treat a public email address as permission to send repeated messages.

Only after a small group of people found the tool useful would I add a backend, secure accounts, background jobs to refresh the company data, or team features. I’d test each addition with real users and keep the product small if the extra complexity wasn’t helping.
