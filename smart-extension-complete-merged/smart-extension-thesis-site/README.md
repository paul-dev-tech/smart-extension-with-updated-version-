# ELECTROTECH — Group 5 Thesis Website (Option B: Research Bento Monograph)

Showcase website and virtual simulator for:

> **Development of an Automated Multi-Outlet Smart Power Extension Using ESP32 with Scheduling and Energy Usage Monitoring**  
> Faculty of the Institute of Technical Teacher Education · Marikina Polytechnic College  
> Bachelor of Industrial Technology, Major in Electronics · November 2026 (A.Y. 2026–2027)

## Folder Structure

```text
smart-extension-thesis-site/
├── index.html                  # Option B Bento Home + playable 4-outlet mini strip + bottom 5-researcher bar
├── demo.html                   # Full interactive simulator (4 outlets, DS3231 schedules, OLED, 10A trip, Meralco est.)
├── hardware.html               # Interactive AC/DC isolation diagram + component specification table
├── research.html               # IPO framework, 8-step process, ISO/IEC 25010:2023, formulas, references
├── team.html                   # Directory overview of all 5 Group 5 researchers
├── team/
│   ├── arevalo.html            # Lloyd Alen A. Arevalo profile page
│   ├── arquilos.html           # Jhon Paul Arquilos profile page
│   ├── barcela.html            # Bryant N. Barcela profile page
│   ├── bolito.html             # Trixie P. Bolito profile page (fixed white polo + microchip pin avatar)
│   └── borbon.html             # Gabriel Borbon profile page
├── css/
│   └── styles.css              # Shared Option B :root palette, bento layout, responsive nav, ripples, toasts
├── js/
│   ├── data.js                 # Centralized sanitized researcher data, hardware specs, references
│   ├── simulator.js            # Shared simState & renderSimulation() synced via localStorage
│   └── app.js                  # Nav drawer, tactile button ripples, toasts, hardware hotspots, phase filters
├── assets/
│   └── avatars/                # Optimized 512x512 cartoon portraits for all 5 researchers (~180 KB total)
│       ├── arevalo.jpg
│       ├── arquilos.jpg
│       ├── barcela.jpg
│       ├── bolito.jpg
│       └── borbon.jpg
└── README.md
```

## Run Locally (VS Code Live Server)

1. Extract `smart-extension-thesis-site-option-b.zip`.
2. Open the `smart-extension-thesis-site` folder in **VS Code**.
3. Install the **Live Server** extension (if not yet installed).
4. Right-click `index.html` → **Open with Live Server**.

## Deploy to GitHub Pages

1. Push the **contents** of `smart-extension-thesis-site/` (so `index.html` is at the repository root) to `https://github.com/paul-dev-tech/smart-extension-with-updated-version-`.
2. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch** → select `main` and `/ (root)`.
3. Visit `https://paul-dev-tech.github.io/smart-extension-with-updated-version-/`.

All links use relative paths (`css/styles.css`, `../js/app.js`, etc.) so every page works cleanly under a GitHub Pages repository subpath.

## Privacy & Pre-Defense Checklist

- **Public privacy:** Personal phone numbers, home street addresses, birthdates, emails, civil status, religion, character references, and resume template artifacts are excluded from this public site.
- **Combined monitoring accuracy:** Clearly states that the single **PZEM-004T V3.0** module measures combined load totals across all four outlets. Update Chapter 2 wording to match before defense.
- **Simulation disclaimer:** Every simulated wattage/kWh/trip reading is clearly marked as *DEMO SIMULATION* and is not connected to live hardware.
- **Rated current/wattage:** Once finalized during Chapter 4 prototype testing, update `demoMaxAmps` in `js/simulator.js` / `js/data.js` and fill in the exact rated load in Chapter 1 Scope & Delimitations.
