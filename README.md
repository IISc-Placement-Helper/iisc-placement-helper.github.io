# Placement HQ

Your placement season on one screen: every OCCaP form with a live countdown, your tests and interviews, a
calendar that feeds your phone's alarms, your own shortlists and results from the OCCaP sheet (My status), a
shortlist checker, the full text of every JD, a CV-to-JD match, and a DSA review queue. It runs in the browser,
installs like an app on Android, iPhone and laptops, works offline, and keeps your data on your own devices.

**Site:** https://iisc-placement-helper.github.io (it opens only with your batch's link; see step 1).

Not an official OCCaP service: always confirm dates in the OCCaP mail.

---

## Quick start (2 minutes)

1. **Open your batch link.** Your placement representative shares a link of the form
   `https://iisc-placement-helper.github.io/#k=…` in the batch group. Open it once on each device. The part after
   `#` is the key that unlocks the company list; the app saves it and removes it from the address bar.
   Opened the site without it? Paste the whole link into the box on the locked screen.
2. **Install it** (optional, recommended):
   | Device | How |
   | --- | --- |
   | Android (Chrome) | Tap **Install the app** on Home, or Chrome menu ⋮ → **Install app** / **Add to Home screen**. |
   | iPhone / iPad (Safari) | Share □↑ → **Add to Home Screen**. Then open the new icon and paste your batch link once: iOS keeps the installed app's storage separate from Safari. |
   | Laptop (Chrome / Edge) | The install icon at the right end of the address bar, or menu → **Install Placement HQ**. |
   | Any other browser | Just bookmark the page; everything works in a tab too. |
3. **Tell it who you are** (Settings → *My identifiers*): your name as OCCaP writes it, your email and your SR
   number. They are used only to spot your own rows in pasted shortlists and never leave your devices except
   inside your encrypted sync.
4. **Mark your roles** (Companies): for each form you applied to, set the role's status (applied, shortlisted,
   test, interview, offer…). Home and the calendar now follow *your* season.

## Daily use

| Tab | What you do there |
| --- | --- |
| **Home** | The next 7 days: form deadlines with countdowns, your tests and interviews, a warning if two of them clash, and "what changed since your last visit" (new forms, moved deadlines, new test dates). |
| **Status** (My status) | Your own entries on the OCCaP lists: test and interview shortlists, waitlists, selections, with your next date and an outcome for each company. Needs a sign-in with your IISc Microsoft account (see below). |
| **Companies** | Search or filter by track (HPC, AIML, SW, DS, HARDWARE, EMBEDDED, MECH, OTHER) or **My roles**. Each card has the deadline, roles, CTC and location where announced, process, notes from the OCCaP mails, and test/interview details. Set status, notes and dates per role. |
| **JDs** | The full text of every company's JD and JAF files: search all of them at once or pick one company. |
| **Calendar** | Month view and list. Each item has **Add to Google Calendar** and **Download .ics**; **Export all (.ics)** adds every deadline, test and interview at once. |
| **Shortlists** | Paste a tab of the OCCaP Excel sheet and press **Check**: schedules go into your calendar, and shortlists are checked for your name, email or SR number with one-click status updates (and undo). |
| **CV** | Choose your CV as a PDF (or paste its text) and press **Score my CV**: every job description is ranked by keyword coverage, with the keywords you match and miss. |
| **DSA** | The NeetCode-style problem list with To do / Done / Revisit and a review queue at 1, 3, 7 and 21 days. |
| **Settings** | Identifiers, device sync, encrypted backup, export, delete. |

### Season guide

**Guide** is for juniors heading into internships and for anyone still interviewing:

- **Internships:** an eight-week plan you can tick off (ticks sync like your other data), how a season runs, the rules
  that catch people out, and one full internship season date by date.
- **What gets asked:** the topics seniors' interview reports mention most, and the skills this season's JDs name, by kind
  of role.
- **Season log:** what every update added. Closed companies, their JDs and pay stay on the site.

Juniors get their own link (`#j=…`). It opens only the internship guide and DSA practice: no companies of this season, no
pay, no JD text, no season log.

### Alarms and calendar
- **Android:** tap **Add to Google Calendar** on an item, or import the exported `.ics` in Google Calendar
  (calendar.google.com → Settings → Import). Turn on notifications for that calendar in the Google Calendar app.
- **iPhone / Mac:** tap **Download .ics** or **Export all (.ics)** and open the file: Calendar adds the events
  with two alerts each, 1 day and 1 hour before.
- **Outlook / others:** open the `.ics` file.
- Dates change? Export again: events keep the same IDs, so calendars that support updates (Apple, Outlook)
  replace them instead of duplicating. Google may add a second copy; delete the old one.

### My status
Like a placement portal, but only for you: every company where OCCaP's sheet lists you, as one card each.

- **Open it.** My status needs a sign-in, which works only at the app's second address (on Azure). On the usual
  address, the Status tab has an **Open My status** button that takes you there with your batch link, so the app
  opens unlocked. Install the app from that address too if you want alerts.
- **Sign in** with **Sign in with Microsoft (IISc account)** and your `yourname@iisc.ac.in` account. Other Microsoft
  or GitHub accounts are refused. If Microsoft keeps picking a personal account, use a private window.
- **Then enter your personal code**, once on each device. It came to your IISc inbox from OCCaP-helper and looks like
  `ABCDE-12345` (any case; dashes and spaces do not matter). Keep it to yourself. Wrong code or lost the mail? Ask
  the site admin to resend it.
- **Upcoming** lists your next test or interview first, with a countdown, then the date, time, mode and venue where
  OCCaP has announced them. **History** lists the rest, most recent first.
- Each card shows the steps you reached (test shortlist, test, interview shortlist, interview, result) and one
  outcome: *Upcoming*, *Awaiting result* (your date has passed and the company's results are not out), *Selected* or
  OCCaP's own words (*Blocked for Selected Company*, *Permitted for Dream Company*), *Waitlisted*, *Not shortlisted
  for interview* (the company's interview list is out and you are not on it), or *Not selected* (the interview is
  over, the company's results are out and they do not list you).
- **New entries** get a badge on the Status tab and a card on Home; **Mark all seen** clears them. Press **Enable
  notifications** to also get a phone or desktop notification. The app checks when you open it, when it comes back
  on screen, and every 10 minutes while it is on screen. There is no push server, so a closed app does not notify you.
- **Privacy:** only you see your entries: the server answers only someone signed in with your IISc account who also
  has your personal code. The OCCaP lists are stored encrypted; the site's small server function decrypts them to
  answer you and sends you nothing about anyone else. **Sign out** removes your saved entries and your code from
  that device. The lists come from the OCCaP sheet: always confirm in the OCCaP mail.

### Shortlists: how to paste
On the OCCaP sheet, open the tab, select all its cells (Ctrl+A / ⌘A), copy, and paste into the Shortlists box.
The app detects whether it is a test schedule, interview schedule or shortlist from the headers (or choose it
yourself). Only the schedule rows and **your own** matches are kept; the pasted text, including other
students' names and emails, is discarded.

### JDs
The JDs tab holds the text of each company's job description and JAF files as the companies sent them, with email
addresses and phone numbers removed. Type a few words (for example `python bangalore`) to find every document that
contains all of them, or choose a company; tap a document to read it. The first 40 matches are listed until you press
**Show all**, and **Open in Companies** jumps to that company's card. Scanned (image-only) files have no text and are
not listed: the OCCaP mail has the originals.

### CV match
The PDF is read on your device (pdf.js, bundled with the site); nothing is uploaded. Scanned (image-only) PDFs
have no text: paste the text instead. The score is keyword coverage against each JD, a quick guide for
tailoring, not a prediction of shortlisting.

## Sync your phone and laptop

Your statuses, notes, identifiers, CV text and pasted schedules can follow you across devices through **one
secret, encrypted gist in your own GitHub account**. Only ciphertext goes to GitHub; the key is a sync code that
stays on your devices.

1. On your first device: Settings → *Sync your devices* → **Create a GitHub token with only the gist scope**.
   GitHub opens with only **gist** ticked: set an expiry, press **Generate token**, copy it, paste it into the app
   and press **Start syncing**. The app refuses tokens with wider permissions.
2. On your other device: on the first device open **Show the code and QR for another device** and scan the QR
   with the second device's camera. Or, under **Join your other device instead**, type the sync code and gist id
   with a token from the same GitHub account, and press **Join**.
3. From then on, changes sync on their own: when you open or return to the app, and every minute while it is on
   screen.

Keep the QR to yourself: it contains your token and sync code. When a pairing link or QR is opened, the app first
shows which GitHub account would receive your data; continue only if it is your own account. A link never replaces
sync that is already set up on a device: stop syncing in Settings first. Token expired or revoked? The app says so; paste a new one and press **Save token**. **Stop syncing on this device** forgets the token and code on that device; **Delete synced copy**
removes the gist.

**No GitHub account, or prefer not to?** Settings → *Encrypted backup*: choose a passphrase, **Export encrypted
backup**, send the file to your other device, and **Import backup** there. Imports merge; nothing is lost.

## Privacy, in plain words
- **The company list is "not public", not secret.** It is encrypted with your batch's key, which exists only in
  the shared link. Search engines and outsiders cannot read it; anyone with the link can, and can forward it.
- **Your data is yours.** It lives on your device and leaves it only encrypted (backup file or your own gist).
  The site has no accounts, no analytics, and loads no third-party scripts or fonts. The one exception is My
  status: there you sign in with your IISc Microsoft account (Azure keeps the sign-in in a cookie) and enter the
  personal code mailed to you, and a small server function returns your own entries from the OCCaP lists, to you
  only. Your code is kept on your device until you sign out.
- **Other students' data is never kept.** Shortlist checks keep only your own matches.
- **Delete everything on this device** (Settings) wipes the app's data, the key and its caches from that device.

## FAQ
- **"Locked" screen?** Open the latest batch link from your group. Links change when the key is rotated.
- **Dates look old?** Home shows when the feed was last updated; the site refreshes it whenever you are online.
- **Something is wrong in a company entry?** Tell your placement representative; the OCCaP mail is the source of
  truth.
- **Works offline?** Yes, after the first visit. Sync and feed updates resume when you are back online.

---

# For the placement representative and contributors

Everything below is for whoever maintains the site and its feed.

## Privacy model (technical)

- **The batch key is membership gating, not secrecy.** The company feed is encrypted (AES-GCM-256 under a key
  from HKDF-SHA256) with a batch key that travels in the link fragment, `#k=...`. Browsers never send the
  fragment to a server; the app keeps the key on the device and removes it from the address bar (the browser's
  own history list may still hold the link as it was opened). Anyone with the link can read the feed and can
  forward the link, so the feed is "not public", not secret.
- **The juniors' edition is a second file under a second key.** `juniorsFeed()` in `core.js` builds it from an allow-list
  (guide, topic and skill counts, DSA list), so a field added to the feed later stays out until it is listed there. The
  publisher seals it as `juniors.enc.json`, and stops if the two keys are equal, if either key opens the other file, or if
  any text outside the past schedule names a company of this season. The one table with company names is the guide's past internship
  schedule. Like the batch key, its link can be passed on, and it can be rotated alone.
- **Personal data stays on the device** (IndexedDB, with a localStorage fallback) and leaves it only as
  ciphertext: in a backup file you export (PBKDF2-SHA256, 600,000 rounds, then AES-GCM), or, if live sync is on,
  as an AES-GCM file in a secret gist in the student's own GitHub account (see "Live sync" below).
- **Nothing identifying is collected.** No accounts, cookies, analytics or telemetry; no third-party script,
  style or font at runtime. pdf.js and the QR generator are vendored (`vendor/`) and pinned with SRI, and a
  Content-Security-Policy allows only this origin, the GitHub API and gist hosts for sync, `blob:` workers and `data:` images.
- **Only your own rows are kept from a shortlist.** A pasted tab is analysed in memory and the text box is
  cleared. What is stored: the schedule rows (company, date, time, mode) and, per shortlist, whether you are on
  it. Other students' names, emails and SR numbers are never stored.
- **No company data in this repository**, in clear or encrypted. The encrypted feed is a release asset that the
  Pages workflow copies into the deployed site, so rotating the key leaves nothing decryptable in git history.
- **My status is the one server-side part** (see "My status" below). Per-student OCCaP entries are never committed
  and never in the feed: they ship as the `status` release asset, AES-256-GCM under a key that only the maintainer
  and the Azure app setting hold, and the API returns each student only their own entries, and only with both a
  Microsoft sign-in and the personal code mailed to that IISc address.
- "Delete everything on this device" (Settings) removes the stored data, the key, the caches and the service worker.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The shell and all CSS; CSP and SRI hashes live here |
| `core.js` | Pure logic shared by the app, the publisher and the tests: events, ICS, sheet parsing, shortlist detection, merge, spaced repetition, CV match, JD search, crypto, My status cards and outcomes (`STATUS_ORIGIN` is set here) |
| `app.js` | UI, on-device storage, feed decryption, sync client, My status client |
| `sw.js` | Service worker: shell precached, `vendor/` cached on first use, feed network-first; `/api/`, `/.auth/`, `/login`, `/logout` never touched; notification taps |
| `api/` | Azure Functions for Static Web Apps: `GET /api/status` (`status/` = function.json + entry point, `shared/status.js` = all the logic) |
| `staticwebapp.config.json` | Azure Static Web Apps: routes, sign-in rules, headers (the CSP mirrors `index.html`), API runtime |
| `tools/status.mjs` | Encrypts the per-student records and uploads them as the `status` release asset (`--refresh` runs the ingest first) |
| `tools/release.mjs` | GitHub REST helpers shared by the two tools (replace a release asset, start a workflow) |
| `tools/secrets.mjs` | Creates the local secret files (`.batch-key`, `.status-key`, `.code-secret`) owner-only and never overwrites them |
| `tools/STATUS_SETUP.md` | Step-by-step Azure setup for My status |
| `tools/STATUS_CODES.md` | Mailing each student their personal code with a Word + Outlook mail merge |
| `.github/workflows/swa.yml` | Tests, then deploys the same site plus `api/` to Azure Static Web Apps; skipped until its secret exists |
| `manifest.webmanifest`, `icons/` | Install metadata and the "HQ" icon |
| `vendor/` | pdf.js 4.10.38 and qrcode-generator 2.0.4, unmodified; licences in `vendor/LICENSES.txt` |
| `tools/publish.mjs` | Encrypts a feed file into `feed.enc.json` and, with `--upload`, ships it as the `feed` release asset |
| `test.mjs` | `node test.mjs`: unit tests, crypto, merge, gist sync client (against a fake fetch), publisher, CSP/SRI checks |
| `.github/workflows/pages.yml` | Tests, then deploys the code plus the encrypted feed to GitHub Pages |

## Develop

```sh
node test.mjs                       # no dependencies (also tests api/ and tools/status.mjs)
node tools/publish.mjs --feed <feed.json> --check <checker.js>   # writes feed.enc.json (git-ignored), prints a local link
npx -y serve -l tcp://127.0.0.1:4400 .   # open the printed http://localhost:4400/#k=... link
```

Keep the `127.0.0.1`: this folder holds the key files, and plain `-l 4400` would serve them to everyone on your network.

After editing the CSS in `index.html`, `app.js`, `core.js` or anything in `vendor/`, run `node test.mjs --fix`
to update the CSP and SRI hashes (the tests fail until you do).

## Publish or update the feed

```sh
node tools/publish.mjs --feed <feed.json> --check <checker.js> --upload --site https://iisc-placement-helper.github.io
```

- When the feed has a guide, the same command also publishes the juniors' edition. Its key is `.juniors-key` and its link is
  saved in `JUNIORS_LINK.txt` (both git-ignored; written only when `--site` is an https address). `--new-juniors-key` replaces that key only: the old juniors' link stops
  opening new versions, and the batch link is unaffected.
- `--check` is required: a privacy checker of your own, run as `node <checker.js> <feed.json>` on exactly what
  will be encrypted; nothing is written unless it exits 0. Keep personal terms in that checker, not in this repo.
  The publisher also refuses feeds with email addresses, phone numbers or local file paths, and drops `*_raw` fields.
- The batch key is read from `.batch-key` (git-ignored, created on the first run). Back it up.
- `--new-key` rotates the key: share the new link; old links stop opening the feed once it is deployed.
- `--upload` uses the GitHub REST API with `GITHUB_TOKEN`, or the token your git credential helper already holds; the account needs write access to the repository. `--repo owner/name` overrides the `origin` remote. It then starts the Pages and Azure workflows, so both addresses get the new feed.

Feed shape: `{companies: [{slug, company, deadline, max_roles, poc[], ctc, location, test, interview, kind,
process[], info, roles: [{title, track, ctc, location, eligibility}]}], jds: [{id, label, text}], skills: [],
dsa: [{problem, topic, difficulty, pattern}], jd_docs: [{slug, company, file, text}]}`. `jd_docs` is optional: a
feed without it shows "No JD texts in this feed yet" on the JDs tab.

## Live sync (GitHub Gist)

Nothing to deploy: each student syncs through one secret gist in their own GitHub account, and the site talks
only to `api.github.com` (plus `gist.githubusercontent.com` when the file is over 1 MB and the API truncates it).

- **Token**: a classic personal access token with only the `gist` scope, pasted in Settings and kept on the
  device. The app checks `x-oauth-scopes` on `GET /user` and refuses tokens that also carry `repo`, `admin`,
  `delete_repo`, `workflow` or `user` scopes. (GitHub's device sign-in flow has no CORS, so a static site cannot use it.)
- **Data**: the gist holds one file, `hq.enc` = base64url(IV + AES-GCM of the gzipped state), described as
  "Placement HQ sync (encrypted)". The key comes from a 16-byte sync code via HKDF (`hq-sync-key`); GitHub
  never sees the code.
- **Rounds**: `GET /gists/{id}` with `If-None-Match` (a 304 is free against the rate limit), decrypt, merge
  (per-record last-writer-wins with tombstones), and `PATCH` back when the gist lacks something this device has.
  A change triggers a round 2 s later; the app also polls on focus and every 60 s while visible, one request at a
  time. Gists have no compare-and-swap; merging on every pull makes devices converge without losing records.
- **Errors**: 401 stops syncing until a new token is pasted; 404 offers to create a new gist; a 403/429 with no
  requests left waits until `x-ratelimit-reset`.
- **Pairing**: the QR in Settings opens `#k=<batch>&sync=<code>&g=<gist id>&t=<token>`; the fragment never
  reaches a server and is removed from the address bar. The QR is a credential: it is for the student's own devices.
  Because anyone can craft such a link with their own token and gist, opening one never replaces existing sync on
  that device, and before joining the app checks the token (`/user`) and asks the student to confirm the GitHub
  login that owns it.

## My status (Azure Static Web Apps)

The same static app also deploys to Azure Static Web Apps (Free plan), the only place it has a server: Microsoft
sign-in and one function, `GET /api/status`. GitHub Pages stays the main address; its Status tab links to the
Azure address (`STATUS_ORIGIN` in `core.js`) with the batch key in the fragment. First-time setup:
`tools/STATUS_SETUP.md`.

- **Who may call it.** `staticwebapp.config.json` lets only signed-in users reach `/api/*` (a 401 redirects to
  `/.auth/login/aad`) and blocks the GitHub provider. The Free plan's Microsoft provider accepts any Microsoft
  account and passes the function only `x-ms-client-principal` (base64 JSON: identityProvider, userId, userDetails,
  userRoles), so the function requires `identityProvider === 'aad'` and a `userDetails` that is an `@iisc.ac.in`
  address (trimmed, lower case); anything else gets a 403 with a friendly message.
- **Why a personal code too.** That provider accepts accounts from any Entra tenant, and `userDetails` comes from a
  claim the account's own tenant controls, so anyone can make a tenant whose user claims a victim's IISc address
  ("nOAuth"); nor is it wise to rely on the platform alone to strip a forged `x-ms-client-principal`. So the
  function also requires the header `x-hq-code`: the first 10 Crockford base32 characters (no I, L, O, U) of
  HMAC-SHA256(`CODE_SECRET`, `'hq-code-v1|' + email`), shown as `XXXXX-XXXXX`, compared with
  `crypto.timingSafeEqual` (any case; dashes and spaces ignored; O read as 0, I and L as 1). Missing: 428, wrong:
  403, both with `need: 'code'`; no `CODE_SECRET`: 503, never a fallback to the sign-in alone. No list of codes
  exists anywhere: the function derives the expected code on each request. The maintainer mails every student
  their code once (`node tools/status.mjs --codes`, then `tools/STATUS_CODES.md`).
- **Data.** `status_ingest.py` (outside the repo) turns OCCaP files into records keyed by lower-case email:
  `{v, updated, students: {email: [item]}, lists, results, schedule}`. `tools/status.mjs` refuses records with
  non-IISc keys or anything phone-like, gzips and encrypts them (AES-256-GCM, 12-byte IV, AAD `hq-status-v1`) with
  the 32-byte key in `.status-key` (git-ignored, created on first use), and uploads the ciphertext as the asset
  `status` of the release `status`.
- **The function** (`api/shared/status.js`) reads `STATUS_KEY` and `CODE_SECRET` (32 bytes each, base64) and
  `STATUS_URL` (default: that release asset) from the app settings, fetches and decrypts with a 5-minute in-memory cache (a stale copy beats an error),
  and answers `{email, updated, items: [{id, kind, company, role, list, position, note, first_seen,
  withdrawn_from_list?}], lists, results, schedule}`: the caller's own items, plus company-level facts every student
  sees on the OCCaP sheet anyway (which lists exist, which companies have published results, test and interview
  schedules). `kind` is test_shortlist, interview_shortlist, waitlist, additional_shortlist, selected or
  registration_shortlist; `id` is a hash of (kind, company, role, list), so the app can tell new items. It never
  logs an email address, a code or anything from the records.
- **Local secrets.** `.batch-key`, `.status-key` and `.code-secret` are git-ignored and created by the tools with
  mode 0600 and an exclusive create (never overwritten; on Linux and macOS an existing file readable by others gets
  a warning). Windows ignores those modes, so keep the checkout in a private, unshared folder.
- **Runtime.** Node 22 (`platform.apiRuntime`), Azure Functions programming model v3 (`function.json` plus a
  CommonJS handler), chosen because it needs no npm packages, so the workflow deploys `api/` as is
  (`skip_api_build`). Moving to the v4 model later only changes `api/status/index.js`.
- **The app** asks `/.auth/me` who is signed in (skipped on github.io), then fetches `/api/status` on start, when it
  comes back on screen and every 10 minutes while visible, sending the personal code the student typed once on
  that device (localStorage, under the SHA-256 of the email; a wrong one is dropped; Sign out removes it). New item ids (against a seen list in localStorage under
  the SHA-256 of the email) give the tab badge, the Home card and, if the student enabled them, a notification
  through the service worker. `statusCards` in `core.js` builds one card per company and its outcome; dates come
  from the OCCaP schedule sheets, else the feed's test/interview fields, joined by normalised company name.
- **Refresh the data** (no redeploy needed): put new OCCaP files (the workbook, CSV/TSV exports of its sheets, the
  selection status) in `_work/hq_public/status/inbox/`, or overwrite the interview-shortlist CSV in the parent
  folder, then run `node tools/status.mjs --refresh`. It runs the ingest (counts only on screen; malformed emails
  go to the local `ingest_report.txt`), and encrypts and uploads only if the records changed. The API serves the new
  data within 5 minutes. `--dir` points at another folder holding `status_ingest.py` and `status/`.

## Taking it down

Delete the `feed` release (the site then shows its locked screen) or unpublish GitHub Pages in the repository
settings. For My status, delete the `status` release (the API then answers "try again later") or the Static Web App
in the Azure portal. Students' data is on their own devices and, if they sync, in an encrypted gist in their own GitHub account; "Delete everything on this device" clears it.

## Licence

MIT (see `LICENSE`). Vendored files keep their own licences (`vendor/LICENSES.txt`).
