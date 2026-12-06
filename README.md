# Founderloop

This is a small prototype for finding Indian startup founders who might be a good fit, writing a first draft, and keeping track of what you plan to do next.

## Run it on your computer

You’ll need Node.js 20.19+ or 22.12+. From this folder, run:

```bash
npm install
npm run dev
```

Open the localhost address Vite prints in the terminal. To check a production build:

```bash
npm run build
npm run preview
```

## Try the main flow

1. Open **Your profile** and edit the example profile. Add skills and interests you actually want to use in the drafts.
2. In **Discover**, search for a company or filter by sector. Select a founder to see the company notes, match reason, and source link.
3. Choose **Draft an introduction**. In **Outreach**, edit the subject and message and add a reminder.
4. Change **Track outcome** to see how manually recorded statuses work. Nothing is sent or tracked automatically.
5. To try the self-test, enter an email address you own in your profile and confirm that it is yours. **Open test email to me** should open your email app with the message addressed to that address. The app can’t verify who owns the address. Don’t address or send an email to a founder for this assignment.
6. To check that drafts persist, refresh the page and open **Outreach** again. The draft should still be there.

To clear the demo data, remove `founderloop.profile.v1` and `founderloop.outreach.v1` from Local Storage for the localhost site in your browser’s developer tools, then refresh.

## What this demo does—and doesn’t do

The sample has five companies, with links to the sources used for their profiles. Matching is a simple tag-overlap score, and the draft uses details from your profile and the company notes. There’s no AI model, paid API, account, or server behind it.

Founder email addresses are not included. The app cannot email founders: its only email action opens a message to the address you confirmed as your own, and your email app handles any send. Profile and outreach data stay in this browser and are not backed up or synced.

The sample is intentionally small. It doesn’t check whether a company is hiring, whether a founder’s details have changed, or whether an address is valid.

## Methodology

[METHODOLOGY.md](./METHODOLOGY.md) explains how the sample was put together, the proposed way to find and verify work emails, the cost estimate, and what I would improve next. It’s a local file; you’ll need to review and share it yourself.
