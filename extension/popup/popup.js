const elements = {
  status: document.querySelector('#status-message'),
  outletList: document.querySelector('#outlet-list'),
  outletCount: document.querySelector('#outlet-count'),
  template: document.querySelector('#outlet-template'),
  voltage: document.querySelector('#voltage'),
  current: document.querySelector('#current'),
  power: document.querySelector('#power'),
  energy: document.querySelector('#energy'),
  openDashboard: document.querySelector('#open-dashboard'),
  openOptions: document.querySelector('#open-options')
};

function setStatus(message, kind = 'normal') {
  elements.status.textContent = message;
  elements.status.dataset.kind = kind;
}

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      if (!response?.ok) {
        reject(new Error(response?.error || 'The extension could not complete that request.'));
        return;
      }

      resolve(response);
    });
  });
}

function renderReadings(readings = {}) {
  elements.voltage.textContent = Number(readings.voltage ?? 0).toFixed(1);
  elements.current.textContent = Number(readings.current ?? 0).toFixed(2);
  elements.power.textContent = Number(readings.power ?? 0).toFixed(1);
  elements.energy.textContent = Number(readings.energyKwh ?? 0).toFixed(3);
}

function renderOutlets(outlets = []) {
  elements.outletList.replaceChildren();
  elements.outletCount.textContent = `${outlets.filter((outlet) => outlet.enabled).length}/${outlets.length} on`;

  if (!outlets.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No outlets are configured.';
    elements.outletList.append(empty);
    return;
  }

  for (const outlet of outlets) {
    const fragment = elements.template.content.cloneNode(true);
    const card = fragment.querySelector('.outlet-card');
    const led = fragment.querySelector('.outlet-led');
    const name = fragment.querySelector('.outlet-name');
    const load = fragment.querySelector('.outlet-load');
    const button = fragment.querySelector('.toggle-button');

    card.dataset.enabled = String(outlet.enabled);
    name.textContent = outlet.name;
    load.textContent = `${Number(outlet.loadAmps ?? 0).toFixed(2)} A sample load`;
    button.textContent = outlet.enabled ? 'Turn off' : 'Turn on';
    button.setAttribute('aria-pressed', String(outlet.enabled));
    button.setAttribute('aria-label', `${button.textContent} ${outlet.name}`);

    button.addEventListener('click', async () => {
      button.disabled = true;
      setStatus(`Updating ${outlet.name}…`);

      try {
        const response = await sendMessage({
          type: 'SET_OUTLET_STATE',
          outletId: outlet.id,
          enabled: !outlet.enabled
        });
        renderState(response.deviceState);
        setStatus(`${outlet.name} is now ${outlet.enabled ? 'on' : 'off'}.`, 'success');
      } catch (error) {
        setStatus(error.message, 'error');
      } finally {
        button.disabled = false;
      }
    });

    elements.outletList.append(fragment);
  }
}

function renderState(deviceState) {
  renderReadings(deviceState.readings);
  renderOutlets(deviceState.outlets);
}

async function loadState() {
  setStatus('Loading device state…');

  try {
    const response = await sendMessage({ type: 'GET_DEVICE_STATE' });
    renderState(response.deviceState);
    setStatus(response.deviceState.simulation ? 'Demo device connected.' : 'Device connected.', 'success');
  } catch (error) {
    setStatus(error.message, 'error');
    elements.outletList.replaceChildren();
  }
}

elements.openDashboard.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/index.html') });
  window.close();
});

elements.openOptions.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
  window.close();
});

loadState();
