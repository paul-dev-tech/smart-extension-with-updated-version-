const $ = (selector) => document.querySelector(selector);
const outletGrid = $('#outlet-grid');
const outletTemplate = $('#outlet-template');

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
      if (!response?.ok) return reject(new Error(response?.error || 'Request failed.'));
      resolve(response);
    });
  });
}

function renderSafety(readings) {
  const current = Number(readings.current || 0);
  const limit = 10;
  const banner = $('.safety-banner');
  const title = $('#safety-title');
  const message = $('#safety-message');
  const load = $('#safety-load');
  const icon = $('.safety-icon');

  banner.classList.remove('warning', 'overload', 'safe');
  if (current >= limit) {
    banner.classList.add('overload');
    icon.textContent = '!';
    title.textContent = 'Overload protection active';
    message.textContent = 'The simulated safety limit has been exceeded.';
  } else if (current >= limit * 0.6) {
    banner.classList.add('warning');
    icon.textContent = '!';
    title.textContent = 'Load is approaching the limit';
    message.textContent = 'Consider switching off an outlet before reaching 10 A.';
  } else {
    banner.classList.add('safe');
    icon.textContent = '✓';
    title.textContent = 'All systems safe';
    message.textContent = 'Current load is comfortably below the 10 A protection limit.';
  }
  load.textContent = `${current.toFixed(1)} A / ${limit} A`;
}

function renderReadings(readings = {}) {
  $('#voltage').textContent = Number(readings.voltage || 0).toFixed(1);
  $('#current').textContent = Number(readings.current || 0).toFixed(2);
  $('#power').textContent = Number(readings.power || 0).toFixed(1);
  $('#energy').textContent = Number(readings.energyKwh || 0).toFixed(3);
  renderSafety(readings);
}

function renderOutlets(outlets = []) {
  outletGrid.replaceChildren();
  $('#outlet-count').textContent = `${outlets.filter((outlet) => outlet.enabled).length} of ${outlets.length} active`;

  for (const outlet of outlets) {
    const fragment = outletTemplate.content.cloneNode(true);
    const card = fragment.querySelector('.outlet-card');
    const button = fragment.querySelector('.toggle-button');
    const stateBadge = fragment.querySelector('.state-badge');
    card.dataset.enabled = String(outlet.enabled);
    fragment.querySelector('.outlet-name').textContent = outlet.name;
    fragment.querySelector('.outlet-load').textContent = `${Number(outlet.loadAmps || 0).toFixed(2)} A sample load`;
    stateBadge.textContent = outlet.enabled ? 'ON' : 'OFF';
    stateBadge.classList.toggle('on', outlet.enabled);
    button.textContent = outlet.enabled ? 'Turn off' : 'Turn on';
    button.setAttribute('aria-pressed', String(outlet.enabled));
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        const response = await sendMessage({ type: 'SET_OUTLET_STATE', outletId: outlet.id, enabled: !outlet.enabled });
        renderState(response.deviceState);
      } finally {
        button.disabled = false;
      }
    });
    outletGrid.append(fragment);
  }
}

function renderState(state) {
  renderReadings(state.readings);
  renderOutlets(state.outlets);
  $('#connection-label').textContent = state.simulation ? 'Demo device connected' : 'Device connected';
}

sendMessage({ type: 'GET_DEVICE_STATE' }).then((response) => renderState(response.deviceState)).catch((error) => {
  $('#connection-label').textContent = 'Connection unavailable';
  $('#safety-title').textContent = error.message;
});
