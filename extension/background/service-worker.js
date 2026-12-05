const DEFAULT_DEVICE_STATE = {
  outlets: [
    { id: 'outlet-1', name: 'Outlet 1', enabled: true, loadAmps: 0.09 },
    { id: 'outlet-2', name: 'Outlet 2', enabled: false, loadAmps: 0.30 },
    { id: 'outlet-3', name: 'Outlet 3', enabled: true, loadAmps: 0.14 },
    { id: 'outlet-4', name: 'Outlet 4', enabled: false, loadAmps: 0.35 }
  ],
  readings: {
    voltage: 229,
    current: 0.54,
    power: 123.66,
    energyKwh: 0.237
  },
  simulation: true
};

const STATE_KEY = 'deviceState';

async function getDeviceState() {
  const result = await chrome.storage.local.get(STATE_KEY);
  return result[STATE_KEY] || structuredClone(DEFAULT_DEVICE_STATE);
}

async function saveDeviceState(deviceState) {
  await chrome.storage.local.set({ [STATE_KEY]: deviceState });
  return deviceState;
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(STATE_KEY);

  if (!existing[STATE_KEY]) {
    await saveDeviceState(DEFAULT_DEVICE_STATE);
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const existing = await chrome.storage.local.get(STATE_KEY);

  if (!existing[STATE_KEY]) {
    await saveDeviceState(DEFAULT_DEVICE_STATE);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') {
    sendResponse({ ok: false, error: 'Invalid message.' });
    return false;
  }

  if (message.type === 'GET_DEVICE_STATE') {
    getDeviceState()
      .then((deviceState) => sendResponse({ ok: true, deviceState }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));

    return true;
  }

  if (message.type === 'SET_OUTLET_STATE') {
    const { outletId, enabled } = message;

    if (typeof outletId !== 'string' || typeof enabled !== 'boolean') {
      sendResponse({ ok: false, error: 'outletId and enabled are required.' });
      return false;
    }

    getDeviceState()
      .then((deviceState) => {
        const outlet = deviceState.outlets.find((item) => item.id === outletId);

        if (!outlet) {
          throw new Error(`Unknown outlet: ${outletId}`);
        }

        outlet.enabled = enabled;
        return saveDeviceState(deviceState);
      })
      .then((deviceState) => sendResponse({ ok: true, deviceState }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));

    return true;
  }

  sendResponse({ ok: false, error: `Unsupported message type: ${message.type}` });
  return false;
});
