# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Roll No: 2601040031**

SkillSwap is a client-side Peer Skill Exchange & Time-Credit web application built with plain HTML, CSS, and vanilla JavaScript (ES modules) with zero build steps and zero external dependencies.

## Features Completed

- **Header & Demo Member Switcher**: Displays `Roll No: 2601040031` persistently, app name, `Acting as` dropdown for 6 members (`Aarav`, `Meera`, `Rohan`, `Sana`, `Kabir`, `Isha`), live computed credit balance, Dark Mode toggle, Reset Demo button (with confirmation), and responsive navigation tabs (`Marketplace`, `Wallet`, `My Sessions`, `Mentor Desk`).
- **Module A — Skill Marketplace**:
  - 15 seeded offers across 6 categories (`Programming`, `Languages`, `Music`, `Design`, `Academics`, `Life Skills`), mixed levels and durations (`30`/`60` min), and costs `1–5` credits.
  - Simultaneous search (title or mentor name, case-insensitive), Category filter, Level filter, and Sort (`Credit cost: Low → High`, `Credit cost: High → Low`, `Rating: High → Low`).
  - `Your offer` and `Fully Booked` badges, disabled booking for 0 open slots, slot picker modal showing disabled `Booked`/`Past` slots alongside selectable open slots, empty filter state with `Clear filters`, and `Recommended for you` suggestions based on booked categories.
- **Module B — Credit Wallet**:
  - Balance is always computed dynamically as `10 + sum(ledger amounts for member)`.
  - Transaction ledger (table on desktop, stacked cards on mobile) with date/time, type badge, colored amount, session reference, and chronological running balance.
  - Visible reconciliation line (`Starting 10 + ledger total X = Balance Y`), green `Ledger OK` integrity indicator, empty state, and CSV export (`Export Ledger CSV`).
- **Module C — Session Booking (`rules.js` → `bookSlot`)**:
  - Enforces all 6 business validations: own offer, past slot, already taken slot, insufficient credits, max 3 active bookings, and `[start, start + duration)` overlap detection.
  - Deducts credits immediately via a negative ledger entry (mentor receives nothing until completion) and displays a confirmation modal with Booking ID, skill, mentor, time, and credits charged.
- **Module D — My Sessions**:
  - Lists learner's bookings with status badges, Cancel button only for `Booked` sessions, confirmation dialog showing exact refund preview (`>= 2h` full refund, `< 2h` `Math.floor(cost * 0.5)`), slot reopening on cancel, and one-time 1–5 star rating for `Completed` sessions updating offer averages immediately.
- **Module E — Mentor Desk**:
  - Create-offer form with full inline validation (title >= 3 non-space chars, category, level, duration 30/60, integer cost 1–5, >= 1 future unique valid slot).
  - `My Offers` with per-slot status, `Bookings on My Offers` sorted ascending by start time with `Mark Completed` (only allowed by offer mentor when `status === "Booked"` and `Date.now() >= start`), and Mentor Leaderboard.
- **Persistence & Integrity**:
  - Versioned `localStorage` persistence under key `skillswap_v1` saved on every mutation (including selected member and theme).
  - Global `window.verifyIntegrity()` helper checking balance reconciliation, double-booked slots, orphan slot/booking references, and rating consistency.

## File Structure

- `index.html` — Semantic page shell, persistent header, navigation tabs, modal/toast containers.
- `styles.css` — Mobile-first responsive styling with light/dark themes and card-style mobile tables.
- `store.js` — `localStorage` persistence (`skillswap_v1`), constants, and relative-time seed data generator.
- `rules.js` — All business rules, validations, ledger calculations, and `verifyIntegrity()`.
- `ui.js` — Pure DOM rendering functions for each tab, modals, and toasts.
- `main.js` — App bootstrap, event delegation, CSV export, and `window.verifyIntegrity` wiring.

## How to Run Locally

Because the app uses ES modules (`<script type="module">`), serve the folder over any static HTTP server (opening `index.html` via `file://` may be blocked by browser CORS policy for modules):

```bash
# Using Python 3
python3 -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## How to Deploy on Vercel or Netlify

No build command or environment variables are needed.

- **Vercel**: Import the folder/repo, set Framework Preset to **Other**, Build Command to *(empty)*, and Output Directory to `.` (or run `npx vercel --prod`).
- **Netlify**: Drag and drop the project folder onto Netlify Drop, or connect the repo with Build Command *(empty)* and Publish Directory `.`.

## AI Tools Used

- Built and verified with assistance from an AI coding assistant for scaffolding, business-rule verification, and edge-case testing.

## Known Issues / Limitations

- Data is stored locally in the browser's `localStorage` (`skillswap_v1`) without a backend database, so state is per-browser/device.
- `datetime-local` inputs interpret values in the user's local timezone; if a user's system clock is inaccurate, past/future slot checks reflect the browser's `Date.now()`.
