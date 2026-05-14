# Tour Caption Generator — Design Spec
**Date:** 2026-05-14  
**Status:** Approved

---

## Overview

A standalone static web app for generating social media captions for artist tour dates. Users fill in event details (city, venue, date, flag emoji, CTA) and instantly get 3 ready-to-copy caption variations. Part of the Culture Connected internal apps hub.

---

## Architecture

**Type:** Pure static site — HTML + React via Babel (no build step), same pattern as `cc-promovid-generator`.

**Files:**
```
cc-tour-caption-gen/
├── index.html        # Entry point, loads fonts + scripts
├── styles.css        # Dark theme, CC brand variables
└── src/
    └── app.jsx       # Single React component, all logic
```

No backend. No API function. No dependencies beyond React 18 UMD + Babel standalone (CDN). Deployed to Vercel as a static project, linked via the `cc-apps-hub` redirect at `apps.cultureconnected.agency/cc-tour-caption`.

URL extraction is intentionally deferred — to be added after Google SSO is implemented on the hub, at which point a Vercel API function (`api/extract.js`) can be added without changing the frontend.

---

## Fields

All fields are editable text inputs. No field is required — captions generate from whatever is filled.

| Field | Type | Default | Notes |
|---|---|---|---|
| City | Text | empty | Displayed uppercase in caption 01 |
| Venue | Text | empty | |
| Date | Date picker | empty | Displayed as "Month Day" (e.g. "June 18") |
| Flag | Text (emoji) | empty | User pastes/types flag emoji directly |
| Call to action | Text | "Tickets now on sale." | Full sentence, user editable |

---

## Caption Variations

Three deterministic variations, live-updating on every keystroke. If City, Venue, or Date are empty, captions show a placeholder hint instead of generating.

| # | Format |
|---|---|
| 01 (primary) | `CITY 🏳 Join me on DATE at VENUE. CTA` |
| 02 | `DATE — VENUE, City 🏳. CTA` |
| 03 | `VENUE · City 🏳 · DATE. CTA` |

Caption 01 has a red left border to indicate it as the primary/recommended variation.

---

## Copy Behaviour

- **Per-caption copy button** — copies that caption's text to clipboard. Button label changes to "✓ Copied" for 2 seconds, then reverts.
- **Copy all three** button — copies all 3 captions joined by a blank line, for pasting into a doc or notes app.

---

## Visual Design

Matches CC hub brand:
- Background: `#09090a`
- Surface cards: `#111113`
- Accent: `#a9141e`
- Headline font: Space Grotesk 700
- Body/labels/mono: Inter
- Caption 01 marked with a `2px solid #a9141e` left border

Layout (single column, max-width 720px, centred):
1. Header — "Tour Caption Generator" with CC label above
2. Event details card — fields in a 2-column grid (City + Venue), then a 3-column row (Date + Flag + CTA)
3. Generated captions card — 3 caption rows stacked, Copy all button bottom-right

---

## Deployment

- New GitHub repo: `cc-tour-caption-gen`
- New Vercel project: `cc-tour-caption` (URL: `cc-tour-caption.vercel.app`)
- Hub redirect added to `cc-apps-hub/vercel.json`: `/cc-tour-caption` → `cc-tour-caption.vercel.app`
- Hub homepage card added to `cc-apps-hub/index.html`

---

## Out of Scope (this version)

- URL auto-extraction (deferred until SSO is in place)
- Third-person / artist name mode (first-person only)
- Saving / history
- Multiple events in one session
