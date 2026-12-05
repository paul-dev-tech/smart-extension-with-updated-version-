# Implementation notes

## Minimal `background/service-worker.js`

```js
const DEFAULT_STATE = {
  outlets: [
    { id: "outlet-1", name: "Outlet 1", enabled: true, loadAmps: 0.09 },
    { id: "outlet-2", name: "Outlet 2", enabled: false, loadAmps: 0.30 },
    { id: "outlet-3", name: "Outlet 3", enabled: true, loadAmps: 0.14 },
    { id: "outlet-4", name: "Outlet 4", enabled: false, loadAmps: 0.35 }
  ],
  schedules: {}
};

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get("deviceState");
  if (!current.deviceState) {
    await chrome.storage.local.set({ deviceState: DEFAULT_STATE });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "SET_OUTLET_STATE") return;

  chrome.storage.local.get("deviceState").then(({ deviceState = DEFAULT_STATE }) => {
    const outlet = deviceState.outlets.find((item) => item.id === message.outletId);
    if (outlet) outlet.enabled = Boolean(message.enabled);
    return chrome.storage.local.set({ deviceState });
  }).then(() => sendResponse({ ok: true }));

  return true;
});
```

## Suggested shared state shape

```js
export const DEFAULT_DEVICE_STATE = {
  outlets: [
    {
      id: "outlet-1",
      name: "Outlet 1",
      enabled: true,
      loadAmps: 0.09,
      schedule: { active: true, on: "19:00", off: "23:00" }
    }
  ],
  readings: {
    voltage: 229,
    current: 0.54,
    power: 123.66,
    energyKwh: 0.237
  },
  simulation: true
};
```

## Suggested initial page mapping

| Existing website area | Extension destination |
|---|---|
| `index.html` | `dashboard/index.html` |
| `features.html` | `dashboard/index.html` feature sections |
| `music.html` | Optional music tab or separate extension page |
| `background.html` | `research/background.html` |
| `problem.html` | `research/problem.html` |
| `benefits.html` | `research/benefits.html` |
| `literature.html` | `research/literature.html` |
| `framework.html` | `research/framework.html` |
| `members.html` | `research/members.html` |
| `script.js` | Split among `shared/`, `features/`, and `music/` |
| `tracks.js` | `data/tracks.js` |
| `css/style.css` | Split into feature-specific stylesheets |
```
