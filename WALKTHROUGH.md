# FounderLoop walkthrough

This note is a guide for explaining the project in a demo or interview. The app is a local-first prototype; it does not contact founders or use a server.

## Product walkthrough

1. **Start on Discover.** A first-time visitor can load a clearly fictional sample profile or open Profile and enter their own details. The sample contains five India-based startups and eight founders.
2. **Check a recommendation.** Search or filter by sector. The score is a profile relevance score, not a hiring probability. The detail panel shows the person's verified role and biography when the linked source provides one; unknown facts are labelled as unavailable.
3. **Create and review a draft.** Draft an introduction to a founder. The subject and message are editable, and Professional, Friendly, and Concise tones are available. The wording is built from profile fields and sourced company context using deterministic templates.
4. **Try the test-email workflow.** Enter an address you own and confirm ownership in Profile. Complete the subject and body. Open in Gmail launches a prefilled Gmail Compose page; the default email-app choice uses a `mailto:` URL without opening a blank tab. Copy buttons are available if either email route is unavailable. The app does not click Send.
5. **Track what you did.** Outreach status (Draft, Ready to send, Contacted, Replied, Follow-up needed, Closed) is separate from the self-test status. Mark sent or received only after checking your own mailbox. Contact/reply status, notes, and follow-up date are manual; no message or reminder is sent by the app.
6. **Check persistence and export.** Refresh to see the profile and drafts persist in this browser. Search, filter, delete, and export outreach CSV are available. CSV omits the profile and message body.

## Technical decisions

- **No backend:** The assignment needs a working sample, not production-scale sending. Local storage keeps setup free and avoids collecting user data on a server. It is not secure synced storage.
- **Structured source data:** `src/data.ts` keeps company and founder details separate. Each record links to the source used. Unknown biography data is not guessed.
- **Small domain module:** `src/domain.ts` holds types, legacy-data migration, normalization, matching, and draft generation separately from the UI.
- **Explainable matching:** The app compares user-entered skills, interests, role, experience, and location to a small set of company domains. It applies the documented weights and displays the factor breakdown. Missing profile fields are excluded from the available score; the remaining factors are normalized to 100. That makes scores dependent on which profile fields are filled.
- **Human-in-the-loop email:** Gmail Compose uses encoded URL parameters for the confirmed test address, current subject, and current message. Opening it sets the state to Compose opened only; the user must confirm sent/received separately. The app has no delivery credentials and cannot contact a founder.
- **Draft safety:** Each generated draft stores the profile fields used at creation. Profile changes display a warning. A manually edited draft requires confirmation before regeneration replaces it.
- **Data safety:** The app validates persisted objects, migrates the previous profile and draft shape, keeps test status separate from outreach status, and exports only outreach fields. CSV cells are quoted and formula-leading values are neutralized.
- **No CV parser or LLM:** The profile can be entered manually. A browser PDF parser and generative model would add complexity and reliability/privacy risks not needed for this sample. Current matching and copy are rules, not AI.

## Suggested demo checks

- Use the fictional sample profile and see whether changing interests or skills changes ranking.
- Open two founders from the same company and verify their personal roles and biography sections differ correctly.
- Create a draft, edit it, change the profile, and confirm the warning appears.
- Choose Regenerate draft and cancel once; check the edit remains. Confirm once; check the new profile appears and the warning clears.
- Enter and confirm your own email. Open Gmail Compose and verify the `To`, subject, and body. Do not send to a founder. If you send the test to yourself, mark it manually only after clicking Send; mark received only after checking the inbox.
- Test blank subjects/messages and invalid emails. Email actions should remain disabled.
- Add a note and follow-up date, change outreach status, refresh, then confirm values persist.
- Export a CSV and confirm it contains no profile fields or full message body. Try a note beginning with `=1+1`; it should be exported as text, not a spreadsheet formula.
- Resize to a narrow viewport and check that all navigation and actions remain reachable.

## Interview questions to prepare for

### Why is matching rule-based instead of using an LLM?

The sample is small, so a transparent deterministic score is cheaper and easier to inspect. A model would not fix weak or missing source data. If a local model were evaluated later, I would constrain it to sourced facts, validate its output, and keep user approval in the loop.

### Why does the score normalize when fields are missing?

An empty optional field should not lower a candidate's score as if it were a mismatch. The UI shows the breakdown and uses only categories the profile can support. The trade-off is that scores are less comparable between profiles with different amounts of information.

### How do you keep email personalisation truthful?

Drafts use user-entered profile facts and a linked company description. The draft stays editable, and the source is visible. There is no claim of a personal connection, hiring activity, or founder email address.

### How does email sending work?

There is no send service. The app opens Gmail Compose or the user's default email app, addressed only to an email they entered and confirmed as their own. The user reviews and sends outside the app. A compose opening is not recorded as delivery.

### What would you build next?

I would validate the data workflow and matching with a small group first. If people found relevant matches, I would add a secure backend and a permitted data refresh process. I would not add automatic sending before consent, opt-out, reputation, and audit controls were ready.

## Local commands

```powershell
npm install
npm run dev
npm run build
```

No secrets or environment variables are required.
