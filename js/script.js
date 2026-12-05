const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
    }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach((item) => observer.observe(item));

// Sample outlet state and sample loads in amps (demonstration only)
const state = [true, false, true, false];
const load = [0.09, 0.3, 0.14, 0.35];
function render() {
  $$('[data-i]').forEach((el) => {
    el.classList.toggle('on', state[Number(el.dataset.i)]);
  });
  $$('.mainwire').forEach((el) => el.classList.toggle('on', state.some(Boolean)));
  $$('.schip .st').forEach((el) => {
    el.textContent = state[Number(el.parentElement.dataset.i)] ? 'ON' : 'OFF';
  });
  $$('.ocard').forEach((card) => {
    const i = Number(card.dataset.i);
    card.querySelector('.stat').textContent = state[i] ? 'ON' : 'OFF';
    const btn = card.querySelector('.tbtn');
    btn.textContent = state[i] ? 'Turn OFF' : 'Turn ON';
    btn.setAttribute('aria-pressed', String(state[i]));
  });
}
$$('.tbtn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const i = Number(btn.dataset.i);
    state[i] = !state[i];
    render();
  });
});
render();

if ($('#hero-strip') && !reduce) {
  setInterval(() => {
    const i = Math.floor(Math.random() * 4);
    state[i] = !state[i];
    if (!state.some(Boolean)) {
      state[0] = true;
    }
    render();
  }, 2200);
}

// Sample readings that drift smoothly
let amps = 0.54;
let energy = 0.237;
function tick() {
  const target = state.reduce((sum, on, i) => sum + (on ? load[i] : 0), 0.02);
  amps += (target - amps) * 0.4;
  const volts = 229 + (reduce ? 0 : Math.sin(Date.now() / 1500) * 0.8);
  const watts = volts * amps;
  energy += (watts * 60) / 3600 / 1000;
  const set = (id, value) => {
    if ($(id)) {
      $(id).textContent = value;
    }
  };
  set('#rv', volts.toFixed(1));
  set('#ra', amps.toFixed(2));
  set('#rp', watts.toFixed(1));
  set('#re', energy.toFixed(3));
}
tick();
if (!reduce) {
  setInterval(tick, 1000);
}

// Sample weekly chart
const chart = $('#chart');
if (chart) {
  const days = [110, 160, 120, 140, 210, 160, 150];
  const bars = days.map(() => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    chart.appendChild(bar);
    return bar;
  });
  const draw = () => bars.forEach((bar, i) => {
    bar.style.height = Math.min(100, (days[i] / 250) * 100) + '%';
    bar.title = 'Sample: ' + Math.round(days[i]) + ' Wh';
  });
  setTimeout(draw, 300);
  if (!reduce) {
    setInterval(() => {
      days.forEach((d, i) => { days[i] = Math.max(60, Math.min(240, d + (Math.random() - 0.5) * 24)); });
      draw();
    }, 3000);
  }
}

// Sample schedules (editable): one per outlet
const sched = [
  { i: 0, on: '19:00', off: '23:00', active: true, was: null },
  { i: 1, on: '06:00', off: '22:00', active: true, was: null },
  { i: 2, on: '22:00', off: '06:00', active: true, was: null },
  { i: 3, on: '08:00', off: '17:00', active: true, was: null }
];
const toMin = (t) => {
  const parts = t.split(':').map(Number);
  return parts[0] * 60 + parts[1];
};
const inWin = (min, a, b) => (a < b ? min >= a && min < b : a > b ? min >= a || min < b : false);
let sim = 18 * 60 + 50;
let paused = false;
function drawTrack(row) {
  const s = sched[Number(row.dataset.k)];
  const track = row.querySelector('.track');
  track.querySelectorAll('.seg').forEach((x) => x.remove());
  const a = toMin(s.on);
  const b = toMin(s.off);
  const add = (l, r) => {
    const seg = document.createElement('span');
    seg.className = 'seg';
    seg.style.left = (l / 1440) * 100 + '%';
    seg.style.width = ((r - l) / 1440) * 100 + '%';
    track.appendChild(seg);
  };
  if (s.active && a !== b) {
    if (a < b) {
      add(a, b);
    } else {
      add(a, 1440);
      add(0, b);
    }
  }
  row.querySelector('.stxt').textContent = s.active ? s.on + ' to ' + s.off : 'inactive';
}
function applyTime(min) {
  const hh = String(Math.floor(min / 60)).padStart(2, '0');
  const mm = String(Math.floor(min % 60)).padStart(2, '0');
  $('#clk').textContent = hh + ':' + mm;
  $$('.srow').forEach((row) => {
    const s = sched[Number(row.dataset.k)];
    const on = s.active && inWin(min, toMin(s.on), toMin(s.off));
    row.querySelector('.mk').style.left = (min / 1440) * 100 + '%';
    row.classList.toggle('on', on);
    row.querySelector('.chip').textContent = on ? 'ON' : 'OFF';
    if (s.was !== on) {
      if (s.was !== null) {
        row.classList.remove('ping');
        void row.offsetWidth;
        row.classList.add('ping');
      }
      state[s.i] = on;
      s.was = on;
      render();
    }
  });
}
if ($('#clk')) {
  $$('.srow').forEach((row) => {
    const s = sched[Number(row.dataset.k)];
    row.querySelector('.t-on').value = s.on;
    row.querySelector('.t-off').value = s.off;
    row.querySelector('.s-en').checked = s.active;
    const update = () => {
      s.on = row.querySelector('.t-on').value || s.on;
      s.off = row.querySelector('.t-off').value || s.off;
      s.active = row.querySelector('.s-en').checked;
      s.was = null;
      drawTrack(row);
      applyTime(sim);
    };
    row.querySelectorAll('input').forEach((input) => input.addEventListener('change', update));
    drawTrack(row);
  });
  applyTime(sim);
  $('#sp').addEventListener('click', () => {
    paused = !paused;
    $('#sp').textContent = paused ? 'Play' : 'Pause';
  });
  $('#sset').addEventListener('input', (event) => {
    sim = Number(event.target.value);
    applyTime(sim);
  });
  if (!reduce) {
    setInterval(() => {
      if (!paused) {
        sim = (sim + 6) % 1440;
        $('#sset').value = sim;
        applyTime(sim);
      }
    }, 250);
  }
}

// Sample overload test with a fuse that pops
if ($('#runov')) {
  const svg = $('#fusesvg');
  const limit = 10.0;
  let current = 2.0;
  let timer = null;
  const show = () => {
    const pct = Math.min(100, Math.round((current / limit) * 100));
    $('#oa').textContent = current.toFixed(1);
    $('#ot').textContent = Math.round(30 + (current - 2) * 7);
    $('#opct').textContent = pct;
    if ($('#load-label')) $('#load-label').textContent = pct;
    $('#gfill').style.width = pct + '%';
    const box = $('#ostatbox');
    box.classList.toggle('warn', current >= limit * 0.6 && current < limit);
    box.classList.toggle('over', current >= limit);
    $('#ostat').textContent = current >= limit ? 'OVERLOAD' : current >= limit * 0.6 ? 'Warning' : 'Normal';
    svg.classList.toggle('warm', current >= limit * 0.6 && current < limit * 0.85);
    svg.classList.toggle('hot', current >= limit * 0.85 && current < limit);
  };
  const clear = () => {
    clearInterval(timer);
    current = 2.0;
    svg.classList.remove('pop', 'blown');
    $('#gfill').classList.remove('trip');
    $('#alertbox').hidden = true;
    if (sched.some((s) => s.prev !== undefined)) {
      sched.forEach((s) => {
        s.active = s.prev !== undefined ? s.prev : s.active;
        s.prev = undefined;
        s.was = null;
      });
      $$('.srow').forEach((row) => {
        row.querySelector('.s-en').checked = sched[Number(row.dataset.k)].active;
        drawTrack(row);
      });
      applyTime(sim);
    }
    show();
  };
  $('#runov').addEventListener('click', () => {
    clear();
    timer = setInterval(() => {
      current += 0.2;
      show();
      if (current >= limit) {
        clearInterval(timer);
        svg.classList.add('pop', 'blown');
        $('#gfill').classList.add('trip');
        $('#alertbox').hidden = false;
        sched.forEach((s) => {
          s.prev = s.active;
          s.active = false;
        });
        $$('.srow').forEach((row) => {
          row.querySelector('.s-en').checked = false;
          drawTrack(row);
        });
        applyTime(sim);
        state.fill(false);
        render();
      }
    }, 120);
  });
  $('#resetov').addEventListener('click', clear);
  show();
}

// Music: playlist, floating player, Music page and beat animation
const audio = $('#bgm');
const tracks = window.TRACKS || [];
if (audio && tracks.length) {
  const player = $('#player');
  const canvases = $$('#viz, #viz2, #viz3');
  let ctx = null;
  let analyser = null;
  let data = null;
  let raf = null;
  let store = {};
  let idx = 0;
  let shuffle = false;
  let repeat = false;
  try {
    store = JSON.parse(localStorage.getItem('bgm') || '{}');
  } catch (err) {
    store = {};
  }
  idx = Number.isInteger(store.idx) && store.idx < tracks.length ? store.idx : 0;
  audio.volume = store.vol !== undefined ? store.vol : 0.6;
  ['#mvol', '#mp-vol'].forEach((id) => {
    if ($(id)) {
      $(id).value = audio.volume;
    }
  });
  const fmt = (s) => (isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00');
  const save = () => {
    try {
      localStorage.setItem('bgm', JSON.stringify({ on: !audio.paused, t: audio.currentTime, vol: audio.volume, idx: idx }));
    } catch (err) {
      // storage may be blocked, that is fine
    }
  };
  const loadLyrics = () => {
    const boxes = $$('.lyrics');
    if (!boxes.length) {
      return;
    }
    fetch(tracks[idx].lyrics)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error('missing'))))
      .then((text) => boxes.forEach((box) => { box.textContent = text; box.scrollTop = 0; }))
      .catch(() => boxes.forEach((box) => { box.textContent = 'Add your lyrics to ' + tracks[idx].lyrics; }));
  };
  const label = () => {
    const on = !audio.paused;
    $('#mbtn').textContent = on ? '\u266B Music ON' : '\u266B Music OFF';
    $('#mbtn').classList.toggle('on', on);
    $('#mbtn').setAttribute('aria-pressed', String(on));
    $('#mtitle').textContent = tracks[idx].title;
    if ($('#rl-title')) {
      $('#rl-title').textContent = tracks[idx].title + ' \u2013 ' + tracks[idx].artist;
      $('#rl-play').innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
      $$('#rl-tabs button').forEach((b, i) => b.classList.toggle('on', i === idx));
    }
    if ($('#mp-play')) {
      $('#mp-play').innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
      $('#mp-title').textContent = tracks[idx].title;
      $('#mp-artist').textContent = tracks[idx].artist;
      $$('#mp-list button').forEach((b, i) => b.classList.toggle('on', i === idx));
    }
  };
  const setup = () => {
    if (ctx || window.location.protocol === 'file:') {
      return;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const source = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      data = new Uint8Array(analyser.frequencyBinCount);
    } catch (err) {
      ctx = null;
      analyser = null;
    }
  };
  const levels = () => {
    if (analyser) {
      analyser.getByteFrequencyData(data);
      return Array.from(data).slice(0, 16);
    }
    return Array.from({ length: 16 }, (_, i) => 140 + Math.sin(Date.now() / 220 + i) * 90);
  };
  const draw = () => {
    const vals = levels();
    canvases.forEach((cv) => {
      const g = cv.getContext('2d');
      const w = cv.width / vals.length;
      g.clearRect(0, 0, cv.width, cv.height);
      vals.forEach((v, i) => {
        const h = Math.max(3, (v / 255) * cv.height);
        g.fillStyle = i % 2 ? '#19e3ff' : '#7b5cff';
        g.fillRect(i * w + 2, cv.height - h, w - 4, h);
      });
    });
    player.style.setProperty('--b', ((vals[0] + vals[1] + vals[2]) / 3 / 255).toFixed(2));
    if (!audio.paused && !reduce) {
      raf = requestAnimationFrame(draw);
    }
  };
  const play = async () => {
    setup();
    try {
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume();
      }
      await audio.play();
    } catch (err) {
      $('#mnote').textContent = 'Playback was blocked. Press Play to start audio.';
      if ($('#music-status')) { $('#music-status').textContent = 'TAP PLAY TO START'; $('#music-status').className = 'music-ready'; }
      return;
    }
    $('#mnote').textContent = '';
    if ($('#music-status')) { $('#music-status').textContent = 'NOW PLAYING'; $('#music-status').className = 'music-ready playing'; }
    label();
    cancelAnimationFrame(raf);
    draw();
  };
  const pause = () => {
    audio.pause();
    cancelAnimationFrame(raf);
    player.style.setProperty('--b', '0');
    if ($('#music-status')) { $('#music-status').textContent = 'PAUSED'; $('#music-status').className = 'music-ready'; }
    label();
    save();
  };
  const choose = (i, autoplay) => {
    idx = (i + tracks.length) % tracks.length;
    audio.src = tracks[idx].file;
    $('#mnote').textContent = '';
    loadLyrics();
    label();
    if (autoplay) {
      play();
    }
    save();
  };
  const next = () => choose(shuffle ? Math.floor(Math.random() * tracks.length) : idx + 1, true);
  audio.src = tracks[idx].file;
  audio.addEventListener('loadedmetadata', () => {
    if (store.t && store.t < audio.duration) {
      audio.currentTime = store.t;
      store.t = 0;
    }
    if ($('#mp-dur')) {
      $('#mp-dur').textContent = fmt(audio.duration);
    }
  });
  audio.addEventListener('timeupdate', () => {
    if ($('#mp-seek') && audio.duration) {
      $('#mp-seek').value = (audio.currentTime / audio.duration) * 100;
      $('#mp-cur').textContent = fmt(audio.currentTime);
    }
  });
  audio.addEventListener('ended', () => {
    if (repeat) {
      audio.currentTime = 0;
      play();
    } else {
      next();
    }
  });
  audio.addEventListener('error', () => {
    $('#mnote').textContent = 'Unable to load this audio file. Check the track file path.';
    if ($('#music-status')) { $('#music-status').textContent = 'AUDIO FILE ERROR'; $('#music-status').className = 'music-ready error'; }
  });
  $('#mbtn').addEventListener('click', () => (audio.paused ? play() : pause()));
  $('#mprev').addEventListener('click', () => choose(idx - 1, true));
  $('#mnext').addEventListener('click', next);
  $('#mvol').addEventListener('input', (event) => {
    audio.volume = Number(event.target.value);
    save();
  });
  if ($('#mp-play')) {
    $('#mp-play').addEventListener('click', () => (audio.paused ? play() : pause()));
    $('#mp-prev').addEventListener('click', () => choose(idx - 1, true));
    $('#mp-next').addEventListener('click', next);
    $('#mp-shuf').addEventListener('click', (event) => {
      shuffle = !shuffle;
      event.currentTarget.classList.toggle('on', shuffle);
      event.currentTarget.setAttribute('aria-pressed', String(shuffle));
    });
    $('#mp-rep').addEventListener('click', (event) => {
      repeat = !repeat;
      event.currentTarget.classList.toggle('on', repeat);
      event.currentTarget.setAttribute('aria-pressed', String(repeat));
    });
    $('#mp-seek').addEventListener('input', (event) => {
      if (audio.duration) {
        audio.currentTime = (Number(event.target.value) / 100) * audio.duration;
      }
    });
    $('#mp-vol').addEventListener('input', (event) => {
      audio.volume = Number(event.target.value);
      $('#mvol').value = audio.volume;
      save();
    });
    tracks.forEach((track, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = (i + 1) + '. ' + track.title + ' \u2013 ' + track.artist;
      btn.addEventListener('click', () => choose(i, true));
      $('#mp-list').appendChild(btn);
    });
  }
  if ($('#rl-tabs')) {
    tracks.forEach((track, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = track.title;
      btn.addEventListener('click', () => choose(i, true));
      $('#rl-tabs').appendChild(btn);
    });
    $('#rl-play').addEventListener('click', () => (audio.paused ? play() : pause()));
    $('#rl-prev').addEventListener('click', () => choose(idx - 1, true));
    $('#rl-next').addEventListener('click', next);
    audio.addEventListener('timeupdate', () => {
      const box = $('#rlyr');
      if ($('#rl-auto').checked && audio.duration) {
        box.scrollTop = (audio.currentTime / audio.duration) * (box.scrollHeight - box.clientHeight);
      }
    });
  }
  setInterval(() => {
    if (!audio.paused) {
      save();
    }
  }, 1000);
  window.addEventListener('pagehide', save);
  loadLyrics();
  label();
  if ($('#music-status')) { $('#music-status').textContent = 'READY TO PLAY'; }
  // Do not autoplay on page load: browsers may block it and visitors should control playback.
}
