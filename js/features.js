const outletCatalog = [
  { id: 'outlet-1', name: 'Outlet 1', appliance: 'Lamp', load: 0.09 },
  { id: 'outlet-2', name: 'Outlet 2', appliance: 'Fan', load: 0.30 },
  { id: 'outlet-3', name: 'Outlet 3', appliance: 'Charger', load: 0.14 },
  { id: 'outlet-4', name: 'Outlet 4', appliance: 'Laptop', load: 0.35 }
];

const defaultSchedules = [
  { id: 1, outletId: 'outlet-1', on: '18:00', off: '22:00', active: true, days: 'Mon - Fri' },
  { id: 2, outletId: 'outlet-2', on: '06:00', off: '12:00', active: true, days: 'Mon - Sun' },
  { id: 3, outletId: 'outlet-3', on: '19:00', off: '21:00', active: true, days: 'Mon - Fri' },
  { id: 4, outletId: 'outlet-4', on: '09:00', off: '13:00', active: true, days: 'Mon - Fri' }
];

const state = {
  outlets: Object.fromEntries(outletCatalog.map((outlet, index) => [outlet.id, index === 0 || index === 2])),
  schedules: loadSchedules(),
  time: 1080,
  overload: false,
  events: []
};

function loadSchedules() {
  try {
    const saved = JSON.parse(localStorage.getItem('electrotech-schedules') || 'null');
    return Array.isArray(saved) && saved.length ? saved : structuredClone(defaultSchedules);
  } catch {
    return structuredClone(defaultSchedules);
  }
}

function saveSchedules() {
  localStorage.setItem('electrotech-schedules', JSON.stringify(state.schedules));
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const outletById = (id) => outletCatalog.find((outlet) => outlet.id === id);
const formatTime = (minutes) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
};
const shortTime = (value) => {
  const [hour, minute] = value.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
};
const inWindow = (minutes, start, end) => {
  const toMinutes = (value) => {
    const [hours, mins] = value.split(':').map(Number);
    return hours * 60 + mins;
  };
  const a = toMinutes(start);
  const b = toMinutes(end);
  return a < b ? minutes >= a && minutes < b : minutes >= a || minutes < b;
};

function activeCurrent() {
  if (state.overload) return 0;
  return outletCatalog.reduce((sum, outlet) => sum + (state.outlets[outlet.id] ? outlet.load : 0), 0) + 0.02;
}

function renderTimeline() {
  const container = $('#timeline-rows');
  const axis = [0, 180, 360, 540, 720, 900, 1080, 1260, 1440];
  container.innerHTML = state.schedules.map((schedule) => {
    const outlet = outletById(schedule.outletId);
    const start = schedule.on.split(':').reduce((h, part, index) => h + Number(part) * (index ? 1 : 60), 0);
    const end = schedule.off.split(':').reduce((h, part, index) => h + Number(part) * (index ? 1 : 60), 0);
    const width = end >= start ? Math.max(2, ((end - start) / 1440) * 100) : Math.max(2, ((1440 - start + end) / 1440) * 100);
    const left = (start / 1440) * 100;
    const enabled = schedule.active && inWindow(state.time, schedule.on, schedule.off);
    return `<div class="timeline-row"><span class="timeline-name">${outlet?.name || 'Outlet'} <small>${outlet?.appliance || ''}</small></span><div class="timeline-track"><span class="timeline-segment ${enabled ? 'active' : ''}" style="left:${left}%;width:${width}%"></span><span class="timeline-marker" style="left:${(state.time / 1440) * 100}%"></span></div><span class="timeline-state ${enabled ? 'active' : ''}">${enabled ? 'ON' : 'OFF'}</span></div>`;
  }).join('');
}

function renderSchedules() {
  const list = $('#schedule-list');
  list.innerHTML = state.schedules.map((schedule) => {
    const outlet = outletById(schedule.outletId);
    return `<article class="schedule-row ${schedule.active ? 'enabled' : 'disabled'}" data-schedule-id="${schedule.id}"><span class="schedule-bulb">⌁</span><div class="schedule-name"><strong>${outlet?.name || 'Outlet'} <span>– ${outlet?.appliance || ''}</span></strong><span class="schedule-status">${schedule.active ? 'Enabled' : 'Disabled'}</span></div><span class="schedule-time">◷ ${shortTime(schedule.on)} – ${shortTime(schedule.off)}</span><span class="schedule-days">▣ ${schedule.days}</span><button class="icon-button edit-schedule" type="button" aria-label="Edit schedule">✎</button><button class="icon-button delete-schedule" type="button" aria-label="Delete schedule">▣</button><button class="schedule-toggle ${schedule.active ? 'on' : ''}" type="button" aria-pressed="${schedule.active}" aria-label="Toggle schedule">●</button></article>`;
  }).join('');
  $$('.edit-schedule').forEach((button) => button.addEventListener('click', () => editSchedule(Number(button.closest('.schedule-row').dataset.scheduleId))));
  $$('.delete-schedule').forEach((button) => button.addEventListener('click', () => deleteSchedule(Number(button.closest('.schedule-row').dataset.scheduleId))));
  $$('.schedule-toggle').forEach((button) => button.addEventListener('click', () => toggleSchedule(Number(button.closest('.schedule-row').dataset.scheduleId))));
}

function renderFlow() {
  const particles = $('#flow-particles');
  particles.innerHTML = '';
  outletCatalog.forEach((outlet, index) => {
    const path = document.querySelector(`#path-${outlet.id}`);
    const active = state.outlets[outlet.id] && !state.overload;
    document.querySelector(`[data-outlet="${outlet.id}"]`).classList.toggle('active', active);
    if (!active || !path) return;
    for (let i = 0; i < 2; i += 1) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '4');
      circle.setAttribute('class', 'flow-particle');
      circle.innerHTML = `<animateMotion dur="${1.6 + index * .22}s" begin="-${i * .7}s" repeatCount="indefinite"><mpath href="#path-${outlet.id}"></mpath></animateMotion>`;
      particles.appendChild(circle);
    }
  });
}

function renderProtection() {
  const current = activeCurrent();
  const percentage = Math.min(100, Math.round((current / 10) * 100));
  const warning = current >= 6 && !state.overload;
  $('#current-readout').textContent = `${current.toFixed(1)} A`;
  $('#load-readout').textContent = `${percentage} %`;
  $('#temperature-readout').textContent = `${Math.round(30 + Math.max(0, current - 2) * 7)} °C`;
  $('#protection-fill').style.width = `${percentage}%`;
  $('#protection-fill').classList.toggle('warning', warning);
  $('#protection-fill').classList.toggle('overload', state.overload);
  const status = $('#protection-state');
  status.className = `state-pill ${state.overload ? 'overload' : warning ? 'warning' : 'normal'}`;
  status.textContent = state.overload ? '● Tripped' : warning ? '● Warning' : '● Normal';
  $('#protection-message').innerHTML = `System Status: <strong>${state.overload ? 'Overload Protection Active' : warning ? 'Approaching Limit' : 'Normal'}</strong>`;
  $('#protection-message').className = `system-status ${state.overload ? 'overload' : warning ? 'warning' : ''}`;
}

function render() {
  renderTimeline();
  renderSchedules();
  renderFlow();
  renderProtection();
  $('#sim-clock').textContent = formatTime(state.time);
  $('#time-output').value = `${String(Math.floor(state.time / 60)).padStart(2, '0')}:${String(state.time % 60).padStart(2, '0')}`;
}

function addEvent(message) {
  state.events.unshift(`${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${message}`);
  $('#event-count').textContent = state.events.length;
  $('#event-list').innerHTML = state.events.length ? state.events.map((event) => `<li>${event}</li>`).join('') : '<li>No events recorded.</li>';
}

function editSchedule(id) {
  const schedule = state.schedules.find((item) => item.id === id);
  if (!schedule) return;
  const on = window.prompt('ON time (HH:MM)', schedule.on);
  if (on === null) return;
  const off = window.prompt('OFF time (HH:MM)', schedule.off);
  if (off === null) return;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(on) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(off)) {
    $('#schedule-message').textContent = 'Use 24-hour time, for example 18:00.';
    return;
  }
  schedule.on = on;
  schedule.off = off;
  saveSchedules();
  render();
  $('#schedule-message').textContent = 'Schedule updated.';
  addEvent(`${outletById(schedule.outletId)?.name || 'Outlet'} schedule updated`);
}

function deleteSchedule(id) {
  const schedule = state.schedules.find((item) => item.id === id);
  if (!schedule || !window.confirm('Delete this schedule?')) return;
  state.schedules = state.schedules.filter((item) => item.id !== id);
  saveSchedules();
  render();
  $('#schedule-message').textContent = 'Schedule deleted.';
  addEvent('Schedule deleted');
}

function toggleSchedule(id) {
  const schedule = state.schedules.find((item) => item.id === id);
  if (!schedule) return;
  schedule.active = !schedule.active;
  saveSchedules();
  render();
  addEvent(`${outletById(schedule.outletId)?.name || 'Outlet'} schedule ${schedule.active ? 'enabled' : 'disabled'}`);
}

$('#add-schedule').addEventListener('click', () => {
  const outlet = outletCatalog.find((item) => !state.schedules.some((schedule) => schedule.outletId === item.id));
  const target = outlet || outletCatalog[state.schedules.length % outletCatalog.length];
  const id = Math.max(0, ...state.schedules.map((schedule) => schedule.id)) + 1;
  state.schedules.push({ id, outletId: target.id, on: '18:00', off: '22:00', active: true, days: 'Mon - Fri' });
  saveSchedules();
  render();
  $('#schedule-message').textContent = 'Schedule added.';
  addEvent(`${target.name} schedule added`);
});

$('#time-slider').addEventListener('input', (event) => {
  state.time = Number(event.target.value);
  render();
});

$('#test-overload').addEventListener('click', () => {
  if (state.overload) return;
  state.overload = true;
  outletCatalog.forEach((outlet) => { state.outlets[outlet.id] = false; });
  render();
  addEvent('Overload detected — all outlets disconnected');
});

$('#reset-protection').addEventListener('click', () => {
  state.overload = false;
  state.outlets['outlet-1'] = true;
  state.outlets['outlet-3'] = true;
  render();
  addEvent('Protection reset — demo outlets restored');
});

$('#system-details').addEventListener('click', () => {
  $('#details-panel').hidden = !$('#details-panel').hidden;
});

$('#event-log').addEventListener('click', () => {
  $('#events-panel').hidden = !$('#events-panel').hidden;
});

render();
setInterval(() => {
  if (document.visibilityState === 'visible') {
    state.time = (state.time + 1) % 1440;
    $('#time-slider').value = state.time;
    render();
  }
}, 1000);
