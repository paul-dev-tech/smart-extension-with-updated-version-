/* ============================================================================
   ELECTROTECH — Shared UI Controller
   Handles tactile button ripples, toast notifications, mobile nav drawer,
   bottom 5-researcher bar, hardware explorer hotspots, profile phase filters,
   and cross-member switcher strip.
   ============================================================================ */

(function () {
  const BASE_PATH = document.body.dataset.basePath || "";

  // 1. Tactile Ripple Generator
  function createRipple(target, event) {
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const circle = document.createElement("span");
    const diameter = Math.max(rect.width, rect.height);
    const radius = diameter / 2;
    circle.className = "ripple";
    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    const cx = event && event.clientX ? event.clientX - rect.left : radius;
    const cy = event && event.clientY ? event.clientY - rect.top : radius;
    circle.style.left = `${cx - radius}px`;
    circle.style.top = `${cy - radius}px`;
    const prev = target.querySelector(".ripple");
    if (prev) prev.remove();
    target.appendChild(circle);
    setTimeout(() => circle.remove(), 520);
  }
  window.createRipple = createRipple;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn, .chip-filter, .hw-chip-btn, .researcher-tile");
    if (btn) createRipple(btn, e);
  });

  // 2. Toast Notifications
  function ensureToastContainer() {
    let c = document.querySelector(".toast-container");
    if (!c) {
      c = document.createElement("div");
      c.className = "toast-container";
      c.setAttribute("aria-live", "polite");
      document.body.appendChild(c);
    }
    return c;
  }

  function showToast(message, tone = "info") {
    const container = ensureToastContainer();
    const el = document.createElement("div");
    el.className = `toast ${tone}`;
    el.textContent = message;
    container.appendChild(el);
    while (container.children.length > 3) {
      container.firstChild.remove();
    }
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }
  window.showToast = showToast;

  // 3. Mobile Navigation Drawer
  function initMobileNav() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", () => {
      const open = drawer.getAttribute("data-open") === "true";
      drawer.setAttribute("data-open", String(!open));
      toggle.setAttribute("aria-expanded", String(!open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 4. Bottom 5-Researcher Bar (Homepage)
  function initResearchersBar() {
    const host = document.getElementById("researchers-grid");
    if (!host || !window.SITE_DATA) return;

    host.innerHTML = window.SITE_DATA.researchers
      .map(
        (r) => `
        <a class="researcher-tile" href="${BASE_PATH}team/${r.slug}.html" aria-label="View profile of ${r.fullName}">
          <span class="avatar-ring">
            <img src="${BASE_PATH}${r.avatar}" alt="${r.fullName} cartoon avatar" loading="lazy" />
          </span>
          <span class="researcher-name">${r.shortName}</span>
          <span class="researcher-role">${r.roleShort}</span>
        </a>`
      )
      .join("");
  }

  // 5. Team Directory Page
  function initTeamDirectory() {
    const host = document.getElementById("team-dir-grid");
    if (!host || !window.SITE_DATA) return;

    host.innerHTML = window.SITE_DATA.researchers
      .map(
        (r) => `
        <a class="team-dir-card" href="${BASE_PATH}team/${r.slug}.html">
          <span class="avatar-ring" style="width:88px;height:88px;">
            <img src="${BASE_PATH}${r.avatar}" alt="${r.fullName} cartoon avatar" loading="lazy" />
          </span>
          <div style="min-width:0;">
            <span class="pill pill-burgundy">${r.roleShort}</span>
            <h3 style="font-size:1.1rem;font-weight:700;margin-top:6px;">${r.fullName}</h3>
            <p style="font-size:0.82rem;color:var(--muted);margin-top:3px;">${r.role}</p>
            <span class="link-arrow" style="margin-top:8px;">View capabilities &amp; thesis contributions →</span>
          </div>
        </a>`
      )
      .join("");
  }

  // 6. Hardware Explorer Interactive Selection
  function initHardwareExplorer() {
    const chipRow = document.getElementById("hw-chip-row");
    const detailCard = document.getElementById("hw-detail-card");
    const tableBody = document.getElementById("hw-table-body");
    if (!window.SITE_DATA) return;

    const comps = window.SITE_DATA.hardwareComponents;

    if (tableBody) {
      tableBody.innerHTML = comps
        .map(
          (c) => `
          <tr>
            <td><strong>${c.name}</strong></td>
            <td><span class="mono" style="font-size:0.78rem;">${c.domain}</span></td>
            <td><span class="pill ${c.tier.includes("Core") ? "pill-burgundy" : "pill-slate"}">${c.tier}</span></td>
            <td>${c.summary}</td>
          </tr>`
        )
        .join("");
    }

    if (!chipRow || !detailCard) return;

    function selectComponent(id, announce = false) {
      const comp = comps.find((c) => c.id === id) || comps[0];
      chipRow.querySelectorAll(".hw-chip-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.hwId === comp.id);
      });
      document.querySelectorAll("[data-hw-hotspot]").forEach((el) => {
        const isMatch = el.dataset.hwHotspot === comp.id;
        el.style.strokeWidth = isMatch ? "3" : "1.5";
        el.style.opacity = isMatch ? "1" : "0.78";
      });
      detailCard.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <span class="pill ${comp.tier.includes("Core") ? "pill-burgundy" : "pill-slate"}">${comp.tier}</span>
          <span class="mono" style="font-size:0.76rem;color:var(--muted);">${comp.domain}</span>
        </div>
        <h3 class="card-title">${comp.name}</h3>
        <p style="font-size:0.9rem;color:var(--ink-secondary);margin-top:8px;">${comp.summary}</p>
        <div class="callout info mt-12"><strong>Design Note:</strong> ${comp.notes}</div>`;
      if (announce) showToast(`Inspecting: ${comp.name}`, "info");
    }

    chipRow.innerHTML = comps
      .map(
        (c) =>
          `<button type="button" class="hw-chip-btn" data-hw-id="${c.id}">${c.name.split(" (")[0]}</button>`
      )
      .join("");

    chipRow.querySelectorAll(".hw-chip-btn").forEach((b) => {
      b.addEventListener("click", () => selectComponent(b.dataset.hwId, true));
    });

    document.querySelectorAll("[data-hw-hotspot]").forEach((el) => {
      el.addEventListener("click", () => selectComponent(el.dataset.hwHotspot, true));
    });

    selectComponent("esp32", false);
  }

  // 7. Individual Researcher Profile Page (Phase Filter + Switcher)
  function initProfilePage() {
    const slug = document.body.dataset.member;
    if (!slug || !window.SITE_DATA) return;

    const member = window.SITE_DATA.researchers.find((r) => r.slug === slug);
    if (!member) return;

    const filterRow = document.getElementById("contrib-filter-row");
    const contribList = document.getElementById("contrib-list");
    const switcher = document.getElementById("team-switcher");

    if (filterRow && contribList) {
      function renderContribs(phase, announce = false) {
        const items =
          phase === "all"
            ? member.contributions
            : member.contributions.filter((c) => c.phase === phase);

        filterRow.querySelectorAll(".chip-filter").forEach((b) => {
          b.classList.toggle("active", b.dataset.phase === phase);
          b.setAttribute("aria-pressed", String(b.dataset.phase === phase));
        });

        if (items.length === 0) {
          contribList.innerHTML = `<div class="callout info">No tasks assigned strictly to this phase yet — check "All" for full contributions.</div>`;
        } else {
          contribList.innerHTML = items
            .map(
              (c) => `
              <div class="contrib-item">
                <div>
                  <div class="contrib-title">${c.title}</div>
                  <div class="contrib-detail">${c.detail}</div>
                </div>
                <span class="pill pill-burgundy" style="flex-shrink:0;">${c.phaseLabel}</span>
              </div>`
            )
            .join("");
        }

        if (announce) {
          const label = phase === "all" ? "All Phases" : phase.toUpperCase();
          showToast(`Showing ${items.length} contribution(s) — ${label}`, "info");
        }
      }

      filterRow.querySelectorAll(".chip-filter").forEach((btn) => {
        btn.addEventListener("click", () => renderContribs(btn.dataset.phase, true));
      });

      renderContribs("all", false);
    }

    if (switcher) {
      const others = window.SITE_DATA.researchers.filter((r) => r.slug !== slug);
      switcher.innerHTML = others
        .map(
          (r) => `
          <a class="switcher-item" href="${r.slug}.html">
            <img class="switcher-avatar" src="${BASE_PATH}${r.avatar}" alt="${r.fullName} cartoon avatar" loading="lazy" />
            <div class="switcher-meta">
              <div class="switcher-name">${r.shortName}</div>
              <div class="switcher-role">${r.roleShort}</div>
            </div>
          </a>`
        )
        .join("");
    }
  }

  // 8. Research References Loader
  function initReferences() {
    const refHost = document.getElementById("ref-list");
    if (!refHost || !window.SITE_DATA) return;
    refHost.innerHTML = window.SITE_DATA.references.map((ref) => `<p>${ref}</p>`).join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initResearchersBar();
    initTeamDirectory();
    initHardwareExplorer();
    initProfilePage();
    initReferences();
  });
})();
