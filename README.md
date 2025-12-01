# ShoreSquad

ShoreSquad is a lightweight map-first app idea to mobilize young people for beach cleanups — combining maps, weather, and social features to make eco-action easy and fun.

**What I added:**
- `index.html` — HTML5 boilerplate and accessible sections
- `css/styles.css` — brand color variables, responsive layout
- `js/app.js` — small interactive behaviors (create event, geolocation placeholder, demo weather)
- `.vscode/settings.json` — Live Server config for quick local preview
- `.gitignore` — (existing) ignores `node_modules/` and `.DS_Store`

**Suggested Color Palette**
- Primary (Sea foam): `#2EC4B6` — fresh, youthful, eco-friendly
- Secondary (Surf blue): `#0E7CFF` — energetic, coastal
- Neutral (Sand): `#F6E9C9` — warm background, low contrast fatigue
- Accent (Coral): `#FF6B6B` — friendly calls-to-action
- Dark text (Deep navy): `#0B2545` — high contrast text

Rationale: vibrant sea-foam and surf-blue appeal to younger audiences while coral provides playful CTAs and sand keeps the layout warm and approachable.

**Recommended JavaScript features (interactivity & performance)**
- Lazy-load heavy libs: defer loading map provider (Leaflet/Mapbox) until user interacts with the map.
- Use Geolocation API with graceful fallback and permission UX.
- Integrate a weather API (Open-Meteo, OpenWeatherMap) on-demand and cache results to limit API calls.
- Debounce/Throttle high-frequency handlers (resize, scroll) and use requestAnimationFrame for visual updates.
- Use localStorage for small client-side persistence (saved events), and migrate to a backend/DB for syncing.
- Progressive enhancement: basic HTML/JS should work without third-party scripts.
- Consider Service Worker for offline caching of static assets and recent events.

**UX & Accessibility Principles**
- Semantic HTML: use headings, landmarks, and ARIA where necessary for screen readers.
- Keyboard-first: all actions must be reachable by keyboard and focus visible.
- Color contrast: ensure text meets WCAG AA contrast with background (use deep navy on sand/white backgrounds).
- Mobile-first responsive layout: design for narrow screens first and scale up.
- Reduce cognitive load: present one primary action per view (create or find events).
- Error and permission handling: provide friendly messages when geolocation or network calls fail.
- Privacy by default: ask for location only when needed and explain usage.

If you'd like, I can:
- Integrate Leaflet and add a simple map center/marker flow.
- Wire a real weather API and show forecast tiles on the map.
- Scaffold a small Node/Express backend to persist events and enable social features.
