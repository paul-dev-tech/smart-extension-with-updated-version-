/* ============================================================================
   ELECTROTECH — Centralized Virtual Smart Extension Simulator
   Syncs state across index.html (mini strip) and demo.html (full console)
   via localStorage. Clearly labeled as SIMULATION ONLY — no live hardware.
   Note: Uses ONE combined total meter to accurately mirror a single PZEM-004T V3.0.
   ============================================================================ */

(function () {
  const STORAGE_KEY = "electrotech_sim_state_v1";
  const RATE = 14.7424;     // PHP / kWh (Meralco typical household Sept 2026)
  const MAX_AMPS = 10.0;    // Demo overload trip threshold (confirm final rating in Ch. 4)
  const NOMINAL_V = 220.4;  // Simulated AC RMS voltage

  const APPLIANCE_PRESETS = [
    { id: "lamp", label: "LED Light Bulb", watts: 15 },
    { id: "charger", label: "Phone Charger", watts: 25 },
    { id: "fan", label: "Electric Fan", watts: 65 },
    { id: "laptop", label: "Laptop Adapter", watts: 90 },
    { id: "monitor", label: "Desktop Monitor", watts: 45 },
    { id: "heavy", label: "High-Load Test Heater", watts: 2350 } // Triggers 10A demo trip
  ];

  const DEFAULT_STATE = {
    masterCutoff: false,
    tripped: false,
    energyKwh: 0.42,
    logs: [
      { time: "09:00:00", msg: "Simulation initialized (DEMO MODE — virtual ESP32).", type: "info" }
    ],
    outlets: [
      { id: 1, code: "OUT-1", presetId: "lamp", on: true, onTime: "18:00", offTime: "06:00" },
      { id: 2, code: "OUT-2", presetId: "fan", on: true, onTime: "21:00", offTime: "05:30" },
      { id: 3, code: "OUT-3", presetId: "charger", on: false, onTime: "22:00", offTime: "01:00" },
      { id: 4, code: "OUT-4", presetId: "laptop", on: false, onTime: "08:00", offTime: "17:00" }
    ]
  };

  function getPreset(presetId) {
    return APPLIANCE_PRESETS.find((p) => p.id === presetId) || APPLIANCE_PRESETS[0];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      if (!parsed.outlets || parsed.outlets.length !== 4) {
        return JSON.parse(JSON.stringify(DEFAULT_STATE));
      }
      return parsed;
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(simState));
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }

  let simState = loadState();

  function timeNow() {
    return new Date().toLocaleTimeString("en-PH", { hour12: false });
  }

  function addLog(msg, type = "info") {
    simState.logs.unshift({ time: timeNow(), msg, type });
    if (simState.logs.length > 14) simState.logs.pop();
  }

  function computeMetrics() {
    let totalW = 0;
    let activeCount = 0;

    if (!simState.masterCutoff && !simState.tripped) {
      simState.outlets.forEach((o) => {
        if (o.on) {
          totalW += getPreset(o.presetId).watts;
          activeCount += 1;
        }
      });
    }

    const voltage = simState.masterCutoff || simState.tripped ? 0.0 : NOMINAL_V;
    const current = voltage > 0 ? totalW / voltage : 0.0;
    const pct = Math.min(100, (current / MAX_AMPS) * 100);
    const estHourCost = (totalW / 1000) * RATE;
    const estDay8hCost = estHourCost * 8;
    const estKwhCost = simState.energyKwh * RATE;

    return {
      totalW,
      voltage,
      current,
      pct,
      activeCount,
      estHourCost,
      estDay8hCost,
      estKwhCost
    };
  }

  function checkOverload(sourceLabel) {
    const m = computeMetrics();
    if (m.current > MAX_AMPS && !simState.tripped) {
      simState.tripped = true;
      simState.outlets.forEach((o) => (o.on = false));
      addLog(
        `DEMO OVERLOAD TRIP (${sourceLabel}): Load exceeded ${MAX_AMPS.toFixed(1)}A limit — all relays opened.`,
        "alert"
      );
      if (window.showToast) {
        window.showToast(`10A Overload Trip! All 4 relays switched OFF.`, "danger");
      }
      return true;
    }
    return false;
  }

  function notify(msg, tone) {
    if (window.showToast) window.showToast(msg, tone);
  }

  function toggleOutlet(outletId) {
    if (simState.masterCutoff) {
      notify("Master Cutoff is active. Release it before toggling outlets.", "warn");
      return;
    }
    if (simState.tripped) {
      notify("Fuse trip active! Click Reset Overload Trip first.", "danger");
      return;
    }
    const outlet = simState.outlets.find((o) => o.id === outletId);
    if (!outlet) return;
    outlet.on = !outlet.on;
    const preset = getPreset(outlet.presetId);
    addLog(`${outlet.code} switched ${outlet.on ? "ON" : "OFF"} (${preset.label}).`);

    const didTrip = checkOverload(outlet.code);
    if (!didTrip) {
      notify(`${outlet.code} turned ${outlet.on ? "ON" : "OFF"} · ${preset.label}`, outlet.on ? "success" : "info");
    }
    saveState();
    renderSimulation();
  }

  function setOutletPreset(outletId, presetId) {
    const outlet = simState.outlets.find((o) => o.id === outletId);
    if (!outlet) return;
    outlet.presetId = presetId;
    const preset = getPreset(presetId);
    addLog(`${outlet.code} load profile changed to ${preset.label} (~${preset.watts}W).`);
    const didTrip = outlet.on ? checkOverload(outlet.code) : false;
    if (!didTrip) {
      notify(`${outlet.code} set to ${preset.label}`, "info");
    }
    saveState();
    renderSimulation();
  }

  function saveSchedule(outletId, onTime, offTime) {
    const outlet = simState.outlets.find((o) => o.id === outletId);
    if (!outlet) return;
    outlet.onTime = onTime;
    outlet.offTime = offTime;
    addLog(`DS3231 Schedule saved for ${outlet.code}: ON ${onTime} / OFF ${offTime}.`);
    notify(`Schedule updated for ${outlet.code} (${onTime} → ${offTime})`, "success");
    saveState();
    renderSimulation();
  }

  function toggleMasterCutoff() {
    simState.masterCutoff = !simState.masterCutoff;
    if (simState.masterCutoff) {
      addLog("MASTER CUTOFF engaged — all 4 outlets isolated (5V UPS retains logic).", "alert");
      notify("Master Cutoff engaged — AC power isolated", "warn");
    } else {
      addLog("MASTER CUTOFF released — normal switching restored.");
      notify("Master Cutoff released — ready", "success");
    }
    saveState();
    renderSimulation();
  }

  function simulateOverloadTest() {
    simState.masterCutoff = false;
    simState.tripped = true;
    simState.outlets.forEach((o) => (o.on = false));
    addLog("Simulated 10A overload spike — virtual relay protection tripped all outlets.", "alert");
    notify("Simulated 10A Overload Trip triggered!", "danger");
    saveState();
    renderSimulation();
  }

  function resetTrip() {
    simState.tripped = false;
    simState.masterCutoff = false;
    addLog("Overload latch reset — ESP32 system back in standby.");
    notify("System reset — outlets safe to switch", "success");
    saveState();
    renderSimulation();
  }

  function turnAllOff() {
    simState.outlets.forEach((o) => (o.on = false));
    addLog("ESP RainMaker command: All 4 outlets switched OFF.");
    notify("All 4 outlets switched OFF", "info");
    saveState();
    renderSimulation();
  }

  function turnAllStandardOn() {
    if (simState.masterCutoff || simState.tripped) {
      notify("Release Master Cutoff / Reset Trip first.", "warn");
      return;
    }
    simState.outlets.forEach((o) => {
      if (getPreset(o.presetId).watts <= 1000) o.on = true;
    });
    addLog("ESP RainMaker preset: Standard household loads switched ON.");
    checkOverload("Preset");
    notify("Standard outlets switched ON", "success");
    saveState();
    renderSimulation();
  }

  function formatSocketSvg(isOn, isAlert) {
    const stroke = isAlert ? "#B91C1C" : isOn ? "#047857" : "#64748B";
    const fill = isAlert ? "#FEE2E2" : isOn ? "#D1FAE5" : "#F1F5F9";
    return `
      <svg class="socket-svg" viewBox="0 0 48 34" aria-hidden="true">
        <rect x="1.5" y="1.5" width="45" height="31" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <rect x="12" y="9" width="4.5" height="10" rx="1.5" fill="${stroke}"/>
        <rect x="31.5" y="9" width="4.5" height="10" rx="1.5" fill="${stroke}"/>
        <circle cx="24" cy="24" r="3" fill="${stroke}"/>
      </svg>`;
  }

  function renderMiniStrip() {
    const host = document.getElementById("mini-outlet-strip");
    if (!host) return;
    const m = computeMetrics();
    const isBlocked = simState.masterCutoff || simState.tripped;

    host.innerHTML = simState.outlets
      .map((o) => {
        const preset = getPreset(o.presetId);
        const stateCls = simState.tripped ? "is-tripped" : o.on && !simState.masterCutoff ? "is-on" : "";
        return `
          <button type="button"
            class="mini-outlet-btn ${stateCls}"
            data-toggle-outlet="${o.id}"
            aria-pressed="${o.on && !isBlocked}">
            <span class="outlet-label">
              <span class="outlet-code">${o.code}</span>
              <span class="outlet-device">${preset.label}</span>
            </span>
            <span class="led-dot" aria-hidden="true"></span>
          </button>`;
      })
      .join("");

    host.querySelectorAll("[data-toggle-outlet]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (window.createRipple) window.createRipple(btn, e);
        toggleOutlet(Number(btn.dataset.toggleOutlet));
      });
    });

    const elW = document.getElementById("mini-total-w");
    const elA = document.getElementById("mini-total-a");
    const elV = document.getElementById("mini-voltage");
    const elStatus = document.getElementById("mini-status-pill");

    if (elW) elW.textContent = `${m.totalW.toFixed(0)} W`;
    if (elA) elA.textContent = `${m.current.toFixed(2)} A`;
    if (elV) elV.textContent = `${m.voltage.toFixed(1)} V`;
    if (elStatus) {
      if (simState.tripped) {
        elStatus.className = "pill pill-danger";
        elStatus.textContent = "10A Trip Active";
      } else if (simState.masterCutoff) {
        elStatus.className = "pill pill-amber";
        elStatus.textContent = "Master Cutoff";
      } else {
        elStatus.className = "pill pill-emerald";
        elStatus.textContent = `${m.activeCount}/4 Active`;
      }
    }
  }

  function renderFullDemo() {
    const grid = document.getElementById("demo-outlet-grid");
    if (!grid) return;

    const m = computeMetrics();
    const isBlocked = simState.masterCutoff || simState.tripped;

    grid.innerHTML = simState.outlets
      .map((o) => {
        const preset = getPreset(o.presetId);
        const isActive = o.on && !isBlocked;
        const cardCls = simState.tripped ? "is-tripped" : isActive ? "is-on" : "";
        const optionsHtml = APPLIANCE_PRESETS.map(
          (p) =>
            `<option value="${p.id}" ${p.id === o.presetId ? "selected" : ""}>${p.label} (~${p.watts}W)</option>`
        ).join("");

        return `
          <article class="outlet-card ${cardCls}">
            <div class="outlet-card-top">
              <div style="display:flex;align-items:center;gap:10px;">
                ${formatSocketSvg(isActive, simState.tripped)}
                <div>
                  <div class="mono" style="font-weight:700;font-size:0.95rem;">${o.code}</div>
                  <span class="pill ${simState.tripped ? "pill-danger" : isActive ? "pill-emerald" : "pill-slate"}" style="margin-top:2px;">
                    ${simState.tripped ? "TRIPPED" : simState.masterCutoff ? "CUTOFF" : isActive ? "ON · ACTIVE" : "OFF · STANDBY"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                class="toggle-switch"
                aria-checked="${isActive}"
                aria-label="Toggle ${o.code}"
                data-toggle-outlet="${o.id}"
                ${isBlocked ? "disabled" : ""}>
              </button>
            </div>

            <div>
              <label class="schedule-label" for="preset-${o.id}">Simulated Appliance Load (preset)</label>
              <select id="preset-${o.id}" class="outlet-preset-select" data-preset-outlet="${o.id}">
                ${optionsHtml}
              </select>
            </div>

            <div class="schedule-row">
              <div>
                <label class="schedule-label" for="on-${o.id}">DS3231 Auto ON</label>
                <input id="on-${o.id}" class="schedule-input mono" type="time" value="${o.onTime}" data-on-time="${o.id}" />
              </div>
              <div>
                <label class="schedule-label" for="off-${o.id}">DS3231 Auto OFF</label>
                <input id="off-${o.id}" class="schedule-input mono" type="time" value="${o.offTime}" data-off-time="${o.id}" />
              </div>
            </div>

            <button type="button" class="btn btn-secondary btn-sm btn-block" data-save-sched="${o.id}">
              Save Schedule Preset
            </button>
          </article>`;
      })
      .join("");

    // Bind outlet card controls
    grid.querySelectorAll("[data-toggle-outlet]").forEach((btn) => {
      btn.addEventListener("click", () => toggleOutlet(Number(btn.dataset.toggleOutlet)));
    });
    grid.querySelectorAll("[data-preset-outlet]").forEach((sel) => {
      sel.addEventListener("change", () => setOutletPreset(Number(sel.dataset.presetOutlet), sel.value));
    });
    grid.querySelectorAll("[data-save-sched]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (window.createRipple) window.createRipple(btn, e);
        const id = Number(btn.dataset.saveSched);
        const onVal = grid.querySelector(`[data-on-time="${id}"]`).value;
        const offVal = grid.querySelector(`[data-off-time="${id}"]`).value;
        saveSchedule(id, onVal, offVal);
      });
    });

    // Update combined PZEM-004T telemetry readouts
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("tel-voltage", `${m.voltage.toFixed(1)} V`);
    setText("tel-current", `${m.current.toFixed(2)} A`);
    setText("tel-power", `${m.totalW.toFixed(0)} W`);
    setText("tel-energy", `${simState.energyKwh.toFixed(3)} kWh`);
    setText("tel-cost-hr", `₱${m.estHourCost.toFixed(2)} / hr`);
    setText("tel-cost-day", `₱${m.estDay8hCost.toFixed(2)} (8h est.)`);
    setText("tel-cost-total", `₱${m.estKwhCost.toFixed(2)}`);

    // Mobile sticky bar
    setText("sticky-watts", `${m.totalW.toFixed(0)} W`);
    setText("sticky-amps", `${m.current.toFixed(2)} A`);
    setText("sticky-state", simState.tripped ? "TRIPPED" : simState.masterCutoff ? "CUTOFF" : `${m.activeCount}/4 ON`);

    // Load Meter Bar
    const meterFill = document.getElementById("load-meter-fill");
    const meterLabel = document.getElementById("load-meter-label");
    if (meterFill) {
      meterFill.style.width = `${simState.tripped ? 100 : m.pct.toFixed(1)}%`;
      meterFill.className = "meter-fill" + (simState.tripped || m.pct >= 85 ? " danger" : m.pct >= 60 ? " warn" : "");
    }
    if (meterLabel) {
      meterLabel.textContent = simState.tripped
        ? "OVERLOAD TRIPPED (>10.0A Demo Limit)"
        : `${m.current.toFixed(2)} A / ${MAX_AMPS.toFixed(1)} A (${m.pct.toFixed(0)}%)`;
    }

    // OLED Simulation Screen
    const oledMetrics = document.getElementById("oled-metrics");
    if (oledMetrics) {
      oledMetrics.className = simState.tripped ? "oled-metrics tripped" : "oled-metrics";
      if (simState.tripped) {
        oledMetrics.innerHTML = `
          <div>V: 0.0V</div><div>I: TRIP!</div>
          <div>P: 0W</div><div>FUSE: 10A</div>`;
      } else {
        oledMetrics.innerHTML = `
          <div>V: ${m.voltage.toFixed(1)}V</div><div>I: ${m.current.toFixed(2)}A</div>
          <div>P: ${m.totalW.toFixed(0)}W</div><div>E: ${simState.energyKwh.toFixed(2)}kWh</div>`;
      }
    }
    setText("oled-clock", new Date().toLocaleTimeString("en-PH", { hour12: false }));
    setText(
      "oled-status-text",
      simState.tripped
        ? "ALARM: RELAYS OPENED"
        : simState.masterCutoff
        ? "MASTER CUTOFF (UPS ON)"
        : `ACTIVE: ${m.activeCount}/4 OUTLETS`
    );

    // Master Cutoff button text
    const cutoffBtn = document.getElementById("btn-master-cutoff");
    if (cutoffBtn) {
      cutoffBtn.textContent = simState.masterCutoff ? "Release Master Cutoff" : "Engage Master Cutoff";
      cutoffBtn.className = simState.masterCutoff ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
    }

    // Event log
    const logEl = document.getElementById("event-log");
    if (logEl) {
      logEl.innerHTML = simState.logs
        .map(
          (item) =>
            `<div class="event-log-item ${item.type === "alert" ? "alert" : ""}"><strong>[${item.time}]</strong> ${item.msg}</div>`
        )
        .join("");
    }
  }

  function renderSimulation() {
    renderMiniStrip();
    renderFullDemo();
  }

  // Gentle simulated kWh accumulation & OLED clock tick when on demo page
  setInterval(() => {
    const m = computeMetrics();
    if (m.totalW > 0) {
      // Accelerated slightly for classroom demo visibility
      simState.energyKwh += (m.totalW / 1000) * (1 / 360);
      saveState();
    }
    renderSimulation();
  }, 3000);

  document.addEventListener("DOMContentLoaded", () => {
    const btnCutoff = document.getElementById("btn-master-cutoff");
    const btnTrip = document.getElementById("btn-sim-overload");
    const btnReset = document.getElementById("btn-reset-trip");
    const btnAllOff = document.getElementById("btn-all-off");
    const btnAllOn = document.getElementById("btn-all-on");

    if (btnCutoff) btnCutoff.addEventListener("click", toggleMasterCutoff);
    if (btnTrip) btnTrip.addEventListener("click", simulateOverloadTest);
    if (btnReset) btnReset.addEventListener("click", resetTrip);
    if (btnAllOff) btnAllOff.addEventListener("click", turnAllOff);
    if (btnAllOn) btnAllOn.addEventListener("click", turnAllStandardOn);

    renderSimulation();
  });

  window.simActions = {
    toggleOutlet,
    toggleMasterCutoff,
    simulateOverloadTest,
    resetTrip,
    turnAllOff,
    renderSimulation
  };
})();
