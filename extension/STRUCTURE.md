# ElectroTech browser extension draft

This is a proposed Manifest V3 structure for converting the static ElectroTech research website into a browser extension. It is a draft only and does not modify or push the GitHub repository.

```text
extension/
├── manifest.json
├── README.md
├── assets/
│   ├── icons/
│   │   ├── icon-16.png
│   │   ├── icon-32.png
│   │   ├── icon-48.png
│   │   └── icon-128.png
│   └── illustrations/
│       ├── power-extension.svg
│       └── overload-fuse.svg
├── background/
│   └── service-worker.js
├── popup/
│   ├── index.html
│   ├── popup.js
│   └── popup.css
├── dashboard/
│   ├── index.html
│   ├── dashboard.js
│   └── dashboard.css
├── research/
│   ├── index.html
│   ├── background.html
│   ├── problem.html
│   ├── benefits.html
│   ├── literature.html
│   ├── framework.html
│   ├── members.html
│   ├── research.js
│   └── research.css
├── options/
│   ├── index.html
│   ├── options.js
│   └── options.css
├── shared/
│   ├── constants.js
│   ├── messages.js
│   ├── storage.js
│   ├── outlet-store.js
│   ├── navigation.js
│   └── accessibility.js
├── features/
│   ├── monitoring/
│   │   ├── readings-simulator.js
│   │   └── readings-view.js
│   ├── scheduling/
│   │   ├── scheduler.js
│   │   └── scheduler-view.js
│   ├── overload/
│   │   ├── overload-simulator.js
│   │   └── overload-view.js
│   └── music/
│       ├── player.js
│       ├── lyrics.js
│       └── visualizer.js
├── data/
│   ├── tracks.js
│   ├── navigation.js
│   └── research-sections.js
├── music/
│   ├── song1.mp3
│   ├── song2.mp3
│   └── song3.mp3
└── lyrics/
    ├── song1.txt
    ├── song2.txt
    └── song3.txt
```

## Component responsibilities

### `manifest.json`

Defines the Manifest V3 extension entry points, popup, options page, service worker, icons, and storage permission. This draft intentionally requests no host permissions because the initial design does not read or modify external websites.

### `popup/`

Provides the compact toolbar experience. It should show the current simulated outlet states, a link to the full dashboard, and a link to the research pages.

### `dashboard/`

Contains the interactive monitoring experience currently represented by the demonstrations in `index.html` and `features.html`. It should be the main extension page opened in a new tab or extension page.

### `research/`

Contains the static research content. The existing HTML pages can be moved here after their repeated navigation, footer, and audio-player markup is consolidated.

### `background/service-worker.js`

Owns extension-wide events and alarms. It should eventually handle schedule transitions and persistence that must continue while the popup is closed. The popup must not be responsible for long-running timers because popup pages are destroyed when closed.

### `shared/`

Contains data models, storage helpers, message names, and cross-page utilities. This is where the current parallel arrays such as `state`, `load`, and `sched` should be replaced with a shared outlet model.

### `features/`

Contains independently testable feature modules. Each feature should expose initialization functions and avoid querying unrelated page elements.

### `data/`

Contains configuration rather than behavior. For example, track metadata and research navigation should be data-driven instead of hard-coded in multiple HTML files.

## Recommended extension message flow

```text
popup/dashboard
      │
      │ chrome.runtime.sendMessage()
      ▼
background/service-worker.js
      │
      ├── chrome.storage.local
      ├── future ESP32/device adapter
      └── chrome.alarms for schedule events
```

For the prototype, the service worker can use a mock device adapter. Later, the mock can be replaced with an ESP32 or ESP RainMaker integration without rewriting the UI.

## Important conversion notes

1. A Manifest V3 service worker cannot use `setInterval()` as a reliable long-running scheduler. Use `chrome.alarms` for scheduled work.
2. Do not put real hardware credentials in the extension. Use a secure authenticated backend or the device provider's supported authentication flow.
3. The current website's simulation disclaimer should remain visible until readings are connected to real hardware.
4. Do not request broad host permissions unless the extension actually needs to interact with external pages.
5. The `web_accessible_resources` entry is only necessary if extension assets must be requested by web pages or content scripts. It can be removed for an extension-only dashboard.
6. The MP3 assets are large for an extension package. Consider optional or compressed audio assets before publishing.
