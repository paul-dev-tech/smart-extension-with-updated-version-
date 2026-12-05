const simulation = document.querySelector('#simulation');

const stored = await chrome.storage.local.get('simulationEnabled');
simulation.checked = stored.simulationEnabled !== false;

simulation.addEventListener('change', () => {
  chrome.storage.local.set({ simulationEnabled: simulation.checked });
});
