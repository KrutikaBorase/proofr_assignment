# FounderLoop

FounderLoop is a small workspace for finding startup founders to learn from, drafting a careful first email, and keeping track of your next step. It uses a manually checked sample of five Indian startups.

## Run locally

You need Node.js 20.19+ or 22.12+. In PowerShell, from this folder:

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite. To check the production build:

```powershell
npm run build
npm run preview
```

There are no environment variables, API keys, or backend services to configure.

## Try it

1. Select **Try fictional sample** or enter your own name and target role in **Profile**.
2. Search or filter founders in **Discover**. Select a person to see company information, verified background where available, source links, and the score breakdown.
3. Choose **Draft an introduction**. Edit the subject and message, select a tone, and add notes or a follow-up date.
4. Open **Outreach** and change the outcome status yourself. Statuses do not send messages or detect replies.
5. To test email composition, enter an address you own in **Profile** and confirm the address belongs to you. Then use **Open in Gmail**. Gmail should show a prefilled message addressed to you. Review it there; the app never clicks Send. The alternative email-app option needs a default mail application configured.
6. To check persistence, refresh the page and reopen your profile or draft. For a fresh start, use **Reset local data** in Profile and confirm.

The fictional sample profile is not a real candidate. Replace it before using any draft. Don't send an email to a founder as part of this assignment.

## What the app stores and sends

The profile and outreach records are stored in this browser's `localStorage`; they are not synced or backed up. The app does not collect founder email addresses, send email, read an inbox, verify delivery, or schedule follow-ups. You can manually mark a test email as sent/received and manually record contacted/replied outcomes; these are your confirmations, not automatic checks.

Gmail Compose and the default email application are opened with the recipient set only to the email address you entered and confirmed as your own. The app also lets you copy the subject, message, or complete self-test email. The CSV export includes outreach status, test status, subject, notes, and dates; it excludes profile fields and the message body.

## Project notes

- Matching is deterministic tag/domain overlap, not an AI model or hiring prediction.
- Draft generation uses your profile and the selected company's linked information. It is rule-based and editable.
- Founder education and work history are shown only when supported by a linked source; otherwise the app says the information isn't available from the source.
- CV upload is not implemented. You can enter profile information manually; no CV is uploaded or parsed.
- The database is intentionally small. No additional companies were added just to increase its size.

See [METHODOLOGY.md](./METHODOLOGY.md) for the assignment approach, sourcing and email-cost assumptions. See [WALKTHROUGH.md](./WALKTHROUGH.md) for architecture, product decisions, and interview questions.

## Deploy

The app is a static Vite build and works with Vercel. Use `npm run build` as the build command and `dist` as the output directory. No environment variables are required. Pushes to the connected GitHub branch can trigger a deployment; verify the live app after each deployment.
