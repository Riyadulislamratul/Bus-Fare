# Bus Fare BD

A React 19 + Vite 8 web application for planning local and long-distance bus journeys, estimating road distances, comparing published operator fares, and viewing routes on an interactive map across Bangladesh.

> **Disclaimer:** Local route listings, geocoded stop coordinates, and fare rates are prototype estimates. Long-distance ticket prices are approximate published ranges (not live quotes). Verify current official rules, schedules, and ticket prices with operators before travelling.

## Features

### Phase 1 — Dhaka ↔ Gazipur Local Bus Finder & Fare Calculator
- **Operators included:** Gazipur Paribahan, VIP (VIP 27), Basumati Transport (Bosomuti), and Obhijat Transport *(Gazipur extension needs verification)*.
- **English, alias, and Bengali stop search** with exact canonical matching (prevents false matches such as `Mirpur 1` vs `Mirpur 10`/`11`).
- **Direction-aware matching:** reverse matching enabled only when supported by published route directories.
- **Local-only Student Fare option (`Are you a student?`):** calculates half fare for local buses only (never intercity), with a concession verification disclaimer.
- **Ceiling rounding:** displays the **actual calculated fare**, **round up to ৳5**, and **round up to ৳10** (calculated from the final student/normal fare).
- **Shared rate table:** all components import from `src/data/fareRates.js`.
- **Segment road distance:** calculates OSRM distance only across the user's selected boarding-to-destination slice with Dhaka–Gazipur corridor bounding-box validation.

### Phase 2 & 3 — Bangladesh Long-Distance Bus Search & Comparison
- **7 operators / 30 bidirectional route records** covering Gazipur, Dhaka, Cox's Bazar, Chattogram, Sylhet, Rangpur, Rajshahi, Khulna, Barishal, Kuakata, and Mymensingh:
  - Green Line Paribahan (`greenlinebd.com`)
  - Shyamoli Paribahan (`shyamolitickets.com`)
  - Hanif Enterprise (`hanifbus.com` / `bdtickets.com`)
  - Ena Transport (`ena.shohoz.com` / `shohoz.com`)
  - Alpha Express (`alphaexpressbd.com`)
  - Sakura Paribahan (`sakuraparibahanbd.com`)
  - SP Golden Line (`spgoldenline.com`)
- **Search by city or boarding counter** (e.g., `Gazipur → Cox's Bazar`, `Rajarbagh → Cox's Bazar`, `Chandra → Chattogram`).
- **Filters & sorting:** filter by operator, AC/Non-AC, and verification status; sort by lowest published fare, earliest departure, coach type, AC/Non-AC, or operator (missing fares/departures always sort last).
- **Side-by-side fare comparison:** selecting a trip plots origin/destination on the Leaflet map, draws the OSRM route `<Polyline>`, and compares the **operator's published ticket fare** separately from the **Bus Fare BD distance-based estimate**.
- **Official booking links** provided as fallback (no fake live seat availability).

### General
- **Interactive Leaflet Map** with origin/destination markers, auto-fit bounds, and OSRM road route `<Polyline>`.
- **Place Search** via OpenStreetMap Nominatim (throttled to 1 req/sec with in-memory cache).
- **Recent Journey History** persisted in `localStorage` (up to 10 journeys).

## Tech Stack

- React 19 + Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Leaflet + React Leaflet (OpenStreetMap tiles)
- Lucide React
- Built-in Node.js test runner (`node:test` + `node:assert/strict`)
- ESLint 10

## Project Structure

```text
Bus Fare/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── tests/
│   ├── busFare.test.js               # Phase 1 local routing, student fare & rounding tests
│   ├── longDistance.test.js          # Phase 2 operator/route metadata & filtering tests
│   ├── longDistancePhase3.test.js    # Phase 3 counter search, sorting & fare comparison tests
│   └── dataQuality.test.js           # Phase 4 duplicate, URL, status & integration tests
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── LocationSearch.jsx        # Nominatim place search
    │   ├── MapView.jsx               # Leaflet map, markers, bounds fit & OSRM polyline
    │   ├── FareSummary.jsx           # Distance-based fare comparison & 45 km rule
    │   ├── BusRouteFinder.jsx        # Dhaka ↔ Gazipur local bus finder
    │   └── LongDistanceFinder.jsx    # Intercity search, sort, compare & booking links
    ├── data/
    │   ├── fareRates.js              # Single shared source of fare rates & helpers
    │   ├── busRoutes.js              # Local routes, stop aliases & direction matching
    │   ├── longDistanceOperators.js  # Separate operator registry
    │   └── longDistanceRoutes.js     # Stable route records, filters & sort helpers
    └── utils/
        ├── routeDistance.js          # Geocoded segment routing with corridor validation
        └── cityCoordinates.js        # Approximate city-center coordinates for map pins
```

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start dev server
npm test         # Run all unit & data-quality tests (node --test)
npm run lint     # Run ESLint
npm run build    # Build production bundle
npm run preview  # Preview production build
```

## Known Limitations

- The route databases are curated starter sets and do **not** cover every bus operator in Bangladesh.
- No operator exposes an open public live-schedule/seat-availability API; live fares and departure times must be checked on operator/partner booking portals.
- Long-distance map pins use approximate city-center coordinates rather than surveyed counter locations.
- Local stop coordinates geocoded via Nominatim are approximate and validated against corridor bounds.
