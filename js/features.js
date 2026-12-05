(() => {
  const svg = document.querySelector('.pf');
  const particleGroup = document.querySelector('#flow-particles');
  const paths = svg ? [...svg.querySelectorAll('.pwire[data-i]')] : [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particleKey = '';

  const addEvent = (message) => {
    const list = document.querySelector('#event-list');
    const count = document.querySelector('#event-count');
    if (!list || !count) return;
    const empty = list.querySelector('li');
    if (empty && empty.textContent === 'No events recorded.') empty.remove();
    const item = document.createElement('li');
    item.textContent = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${message}`;
    list.prepend(item);
    count.textContent = String(list.children.length);
  };

  const renderParticles = () => {
    if (!svg || !particleGroup || !paths.length) return;
    const active = paths.map((path) => path.classList.contains('on'));
    const key = active.map(Boolean).join('');
    if (key === particleKey) return;
    particleKey = key;
    particleGroup.replaceChildren();
    if (reducedMotion) return;
    paths.forEach((path, index) => {
      if (!active[index]) return;
      for (let i = 0; i < 2; i += 1) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('r', '4');
        circle.setAttribute('class', 'flow-particle-old');
        const motion = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
        motion.setAttribute('dur', `${2.2 + index * 0.25}s`);
        motion.setAttribute('begin', `-${i * 1.1}s`);
        motion.setAttribute('repeatCount', 'indefinite');
        const mpath = document.createElementNS('http://www.w3.org/2000/svg', 'mpath');
        mpath.setAttribute('href', `#power-path-${index}`);
        mpath.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `#power-path-${index}`);
        motion.appendChild(mpath);
        circle.appendChild(motion);
        particleGroup.appendChild(circle);
      }
    });
  };

  const syncProtectionState = () => {
    const source = document.querySelector('#ostat');
    const pill = document.querySelector('#protection-state');
    if (!source || !pill) return;
    const value = source.textContent.trim();
    const overload = value === 'OVERLOAD';
    const warning = value === 'Warning';
    pill.className = `state-pill ${overload ? 'overload' : warning ? 'warning' : 'normal'}`;
    pill.textContent = overload ? '● Tripped' : warning ? '● Warning' : '● Normal';
  };

  renderParticles();
  syncProtectionState();
  if (svg) {
    const observer = new MutationObserver(renderParticles);
    paths.forEach((path) => observer.observe(path, { attributes: true, attributeFilter: ['class'] }));
    setInterval(renderParticles, 400);
  }
  setInterval(syncProtectionState, 200);

  document.querySelector('#system-details')?.addEventListener('click', () => {
    const panel = document.querySelector('#details-panel');
    if (panel) panel.hidden = !panel.hidden;
  });
  document.querySelector('#event-log')?.addEventListener('click', () => {
    const panel = document.querySelector('#events-panel');
    if (panel) panel.hidden = !panel.hidden;
  });
  document.querySelector('#runov')?.addEventListener('click', () => addEvent('Overload simulation started'));
  document.querySelector('#resetov')?.addEventListener('click', () => addEvent('Protection reset — sample outlets restored'));
})();
