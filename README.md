# RAVEN — Recon & Analysis Visualization Engine Network

A web-based OSINT dashboard for **Malaysia & ASEAN**: interactive map, RSS news aggregation, auto-classification, and live flight data. Built with React, Vite, Leaflet, and Carto Dark tiles.

---

## Table of contents

1. [What RAVEN does](#what-raven-does)
2. [How to use RAVEN (step by step)](#how-to-use-raven-step-by-step)
3. [Methods behind the dashboard](#methods-behind-the-dashboard)
4. [Tech stack & project layout](#tech-stack--project-layout)

---

## What RAVEN does

- **Map** — Carto Dark OSM centered on Malaysia & ASEAN; zoom/pan as usual.
- **News pins** — Articles from 45+ RSS feeds, placed on the map by inferred location, with category and severity.
- **Live flights** — OpenSky Network aircraft in the region when the Aircraft overlay is on.
- **Legend** — Overlay toggles, category counts, severity filter, article/flight totals.
- **News ticker** — Scrolling headlines at the bottom with category dots and dates.

---

## How to use RAVEN (step by step)

### 1. Prerequisites

- **Node.js** 18+ and **npm** (or yarn/pnpm).
- A terminal and a modern browser.

### 2. Clone or open the project

```bash
cd "/path/to/Malaysia Dashboard"
```

(Use your actual project folder path.)

### 3. Install dependencies

```bash
npm install
```

This installs React, Vite, Leaflet, react-leaflet, and TypeScript tooling. No global tools required.

### 4. (Optional) Configure OpenSky API

Flights work without credentials (anonymous OpenSky). For higher rate limits you can use OpenSky credentials:

1. In the project root, create a file named `.env`.
2. Add (replace with your own values if you have an OpenSky account):

```env
VITE_OPENSKY_CLIENT_ID=your_username_or_client_id
VITE_OPENSKY_CLIENT_SECRET=your_password_or_secret
```

3. Restart the dev server after changing `.env`.  
If these are wrong or missing, RAVEN falls back to anonymous requests; flights still show.

### 5. Start the development server

```bash
npm run dev
```

Vite will print a URL, e.g. `http://localhost:5173` (or 5174, 5175 if ports are in use). Open that URL in your browser.

### 6. Use the interface

1. **Map**  
   - Pan and zoom as on any web map.  
   - Click a **coloured dot** to open the article popup (title, description, category, severity, link, date, source).  
   - Click an **aircraft icon** (when the Aircraft overlay is on) to see flight details (callsign, origin country, altitude, speed, heading).

2. **Legend (right side)**  
   - **Overlays** — Click **People** (default) for news pins only; click **Aircraft** to also load and show live flights. Other overlay buttons are placeholders.  
   - **Categories** — Counts per category (Conflict, Political, Humanitarian, Economic, Disaster).  
   - **Severity** — Click one or more of S1–S5 to filter pins by severity; click again to deselect. When none selected, all pins are shown.  
   - **Footer** — “X articles on map” and, when Aircraft is on, “· Y flights live”.

3. **Collapse / expand**  
   - Use the **▶ / ◀** button next to the legend to collapse or expand it.

4. **News ticker (bottom)**  
   - Scrolls recent headlines; each item has a category dot, title, and date. Click to open the article.

5. **Errors**  
   - If RSS or OpenSky fails, a status message appears above the map; fix config or network and refresh (or click Retry if shown).

### 7. Build for production

```bash
npm run build
```

Output is in `dist/`. To preview that build locally:

```bash
npm run preview
```

Then open the URL Vite prints. For production deployment, serve the `dist/` folder with any static host (e.g. Nginx, Vercel, Netlify).  
**Note:** In production, RSS and OpenSky are requested from the browser; if the host blocks cross-origin requests, you may need a backend proxy for RSS/OpenSky (same idea as the Vite dev proxies).

---

## Methods behind the dashboard

### RSS pipeline (news → map pins)

1. **Feed list**  
   URLs are defined in `src/data/feedUrls.ts` (kept in sync with `RSS link.txt`). Only Malaysia & ASEAN–oriented feeds are included.

2. **Fetching**  
   - **Development:** Each feed URL is requested via the Vite dev proxy at `/api/rss?url=...`. A custom middleware in `vite.config.ts` forwards the request to the real feed URL server-side, so the browser never hits external RSS domains directly and CORS is avoided.  
   - **Production:** The app calls a public CORS proxy (e.g. `corsproxy.io`) with the feed URL. If that proxy is down or restrictive, feeds can fail; a backend proxy is more reliable for production.

3. **Parsing**  
   `src/utils/rss.ts` uses the browser `DOMParser` to parse the XML. It collects `<item>` or `<entry>` nodes and reads `title`, `link`, `pubDate`/`published`/`updated`, and `description`/`summary`/`content`.

4. **Relevance filter**  
   An item is kept only if:  
   - Its title or description matches an ASEAN/Malaysia keyword list (e.g. malaysia, kuala lumpur, singapore, jakarta, asean, …), and  
   - Its publication date is within the last 30 days (if date is missing, the item is kept).

5. **Deduplication & limit**  
   Items are deduplicated by `link` or `title`. Fetching stops when the total number of items reaches the limit (e.g. 2000). Feeds are requested in parallel (e.g. 6 at a time) to speed up loading.

6. **Progressive display**  
   As each batch of items returns, they are converted to “pins” and appended to state so the map fills in gradually instead of waiting for every feed.

### Classification (category & severity)

Implemented in `src/utils/classify.ts`.

- **Category**  
  The combined title + description is matched against keyword rules (regex) for: Conflict, Disaster, Humanitarian, Political, Economic. Each rule has a keyword set; the category with the **most matches** is chosen. Default is Political if nothing wins.

- **Severity (S1–S5)**  
  Another set of keyword patterns assigns a numeric score (1–5) from words like “breaking”, “urgent”, “kill”, “crisis”, “concern”, “announce”, etc. This score is then adjusted:  
  - +1 if the winning category had more than 2 keyword hits,  
  - +1 if the category has a “severity boost” (e.g. Conflict, Disaster) and the current severity is already ≥ 3.  
  The result is clamped to 1–5 and mapped to `s1`–`s5`.

- **Colours**  
  Categories and severity levels each have fixed colours used for map pins, legend, and popups (see `CATEGORY_COLORS` and `SEVERITY_COLORS` in `classify.ts`).

### Location and pin placement

Implemented in `src/utils/locationExtract.ts`.

- **Place list**  
  A list of places (e.g. Kuala Lumpur, Penang, Singapore, Bangkok, Jakarta) with coordinates and optional aliases (e.g. “KL”, “JB”).

- **Matching**  
  The normalized title + description is checked for the first place name (or alias) that appears in the text. If “Malaysia” appears (and no city), the pin is assigned to a generic Malaysia zone.

- **Jitter**  
  Multiple articles for the same place would stack on one point. A “jitter” function offsets each subsequent pin for that place: same base coordinates, but a spiral offset (angle and radius) so pins sit in a cluster. The offset is deterministic (based on place and title) so the same article always gets the same position.

- **Land clamping**  
  Each place has a bounding box of land. Jittered coordinates are clamped into that box so pins do not end up in the sea unless the article is treated as sea-related.

- **Sea-related articles**  
  If the text matches sea/ocean/maritime/strait/navy/vessel/port/etc., and no city is matched, the article is “sea-related”. It is then placed in one of several maritime bounding boxes (e.g. South China Sea, Malacca Strait, Sulu Sea) via `getSeaCoords`, again with deterministic variation so they don’t all overlap.

- **Default (no place, not sea)**  
  If no place and not sea-related, the pin is placed in one of several “Malaysia safe zones” (inland areas) using a hash of the title so the position is stable but spread out.

### OpenSky (live flights)

Implemented in `src/utils/opensky.ts` and `src/hooks/useFlightData.ts`.

- **API**  
  OpenSky’s “state vectors” API returns positions and metadata for aircraft in a bounding box. RAVEN uses a fixed ASEAN box (approx. 92°E–141°E, 10°S–22°N).

- **CORS**  
  OpenSky does not send CORS headers for browser requests. So:  
  - **Development:** Requests go to the Vite proxy `/api/opensky`, which forwards to `opensky-network.org/api` (see `vite.config.ts`).  
  - **Production:** A public CORS proxy is used (e.g. allorigins) to wrap the OpenSky URL; anonymous access works but can be rate-limited.

- **Auth**  
  Optional Basic auth (username/password) can be sent via `VITE_OPENSKY_CLIENT_ID` and `VITE_OPENSKY_CLIENT_SECRET`. If the server returns 401/403, the client retries the same request **without** auth (anonymous). So flights still appear without credentials or with wrong ones.

- **Polling**  
  When the Aircraft overlay is active, the app polls OpenSky every 15 seconds and replaces the list of flights; the map re-renders the flight markers (e.g. rotated by heading). When the overlay is off, polling stops and flight markers are cleared.

### Map and UI

- **Map:** Leaflet + react-leaflet; tile layer is Carto Dark (`dark_all`).  
- **Article markers:** Circle div icons coloured by category; popup content is built in `ArticlePopup` (title, link, description, category/severity badges, date, source).  
- **Flight markers:** Small icons (e.g. plane symbol) rotated by heading; popup shows callsign, ICAO24, origin country, altitude, speed, heading, on-ground status.  
- **Filtering:** The list of pins passed to the map is filtered in `App` by the selected severity set; the legend and ticker use the same filtered list so counts and ticker stay in sync with the map.

---

## Tech stack & project layout

| Layer        | Technology |
|-------------|------------|
| Build       | Vite 6, TypeScript |
| UI          | React 18 |
| Map         | Leaflet 1.9, react-leaflet 4 |
| Tiles       | CartoDB Dark Matter (OSM) |
| Data        | RSS/Atom (DOMParser), OpenSky REST API |

**Relevant paths:**

- `src/App.tsx` — Root layout, overlay/severity state, status messages, passes pins/flights to map and legend.
- `src/components/OSMMap.tsx` — Map container, tiles, article and flight markers.
- `src/components/CollapsibleLegend.tsx` — Overlays, categories, severity filter, footer counts.
- `src/components/NewsTicker.tsx` — Bottom ticker driven by filtered pins.
- `src/hooks/useRssArticles.ts` — Fetches RSS, converts items to pins (location + classification), progressive batching.
- `src/hooks/useFlightData.ts` — Fetches OpenSky when overlay is “aircraft”, 15s polling.
- `src/utils/rss.ts` — Feed URL building (proxy), fetch, parse, relevance, dedup, batching.
- `src/utils/classify.ts` — Category and severity rules and colours.
- `src/utils/locationExtract.ts` — Place matching, jitter, land/sea zones, default coords.
- `src/utils/opensky.ts` — OpenSky request (proxy + auth fallback), response parsing.
- `src/data/feedUrls.ts` — List of RSS feed URLs.
- `vite.config.ts` — `/api/rss` middleware, `/api/opensky` proxy.

For a quick start, follow [How to use RAVEN (step by step)](#how-to-use-raven-step-by-step); for how each part works, see [Methods behind the dashboard](#methods-behind-the-dashboard).
