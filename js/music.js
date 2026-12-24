(function () {
  const $ = (id) => document.getElementById(id);
  const audio = $("audio"), canvas = $("wave"), g = canvas.getContext("2d");
  const play = $("play"), seek = $("seek");
  let actx, analyser, data, url;

  function setup() {
    if (actx) return;
    actx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = actx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.75;
    data = new Uint8Array(analyser.frequencyBinCount);
    actx.createMediaElementSource(audio).connect(analyser);
    analyser.connect(actx.destination);
  }
  function start() {
    setup();
    actx.resume();
    audio.play().catch(() => { $("track").textContent = "Cannot play this file. Try an MP3."; });
  }
  $("file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(file);
    audio.src = url;
    $("track").textContent = file.name;
    play.disabled = false;
    start();
  });
  play.addEventListener("click", () => (audio.paused ? start() : audio.pause()));
  audio.addEventListener("play", () => (play.textContent = "Pause"));
  audio.addEventListener("pause", () => (play.textContent = "Play"));
  const fmt = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  audio.addEventListener("timeupdate", () => {
    const d = audio.duration || 0;
    seek.value = d ? (audio.currentTime / d) * 1000 : 0;
    $("time").textContent = fmt(audio.currentTime) + " / " + fmt(d);
  });
  seek.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
  });

  function draw() {
    const r = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, w, h);
    const live = analyser && !audio.paused;
    let beat = 0;
    if (live) {
      analyser.getByteFrequencyData(data);
      for (let i = 1; i < 8; i++) beat += data[i] / 255 / 7; // bass = beat
    }
    const n = Math.max(32, Math.floor(w / 9));
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1);
      let level = 0.08 + 0.12 * Math.abs(Math.sin(i * 0.35));
      if (live) {
        const v = data[2 + Math.floor(p * p * 250)] / 255;
        level = 0.04 + v * v * (0.45 + beat * 0.55);
      }
      const half = level * (h / 2 - 6), x = 4 + p * (w - 8);
      const color = "hsl(" + (320 - p * 290) + " 75% 68%)";
      g.strokeStyle = g.fillStyle = color;
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, h / 2 - half);
      g.lineTo(x, h / 2 + half);
      g.stroke();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
