/* Light effects: cursor sparkle trail and the ripple from a clicked node. */
window.Effects = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function sparkles(canvas) {
    const g = canvas.getContext('2d');
    const MAX = 60;
    let motes = [];
    let running = false;
    let previous = 0;
    let last = { x: 0, y: 0 };

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener('resize', resize);
    resize();

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || calm.matches) return;
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 14) return;
      last = { x: e.clientX, y: e.clientY };
      if (motes.length >= MAX) motes.shift();
      motes.push({
        x: e.clientX + (Math.random() - 0.5) * 12,
        y: e.clientY + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        size: 1.5 + Math.random() * 3.5,
        age: 0,
        life: 0.6 + Math.random() * 0.7,
      });
      if (!running) {
        running = true;
        previous = performance.now();
        requestAnimationFrame(tick);
      }
    }, { passive: true });

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, now - previous) / 1000);
      previous = now;
      g.clearRect(0, 0, innerWidth, innerHeight);
      motes = motes.filter((m) => (m.age += dt) < m.life);
      g.fillStyle = '#FFE8A3';
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const fade = Math.sin(Math.PI * (m.age / m.life));
        const r = m.size * (0.5 + fade * 0.5);
        g.globalAlpha = fade * 0.65;
        g.beginPath();
        g.moveTo(m.x, m.y - r);
        g.quadraticCurveTo(m.x, m.y, m.x + r, m.y);
        g.quadraticCurveTo(m.x, m.y, m.x, m.y + r);
        g.quadraticCurveTo(m.x, m.y, m.x - r, m.y);
        g.quadraticCurveTo(m.x, m.y, m.x, m.y - r);
        g.fill();
      }
      running = motes.length > 0;
      if (running) requestAnimationFrame(tick);
    }
  }

  function ripple(node) {
    if (calm.matches) return;
    for (let i = 0; i < 2; i++) {
      const wave = document.createElement('span');
      wave.className = 'ripple';
      wave.style.animationDelay = `${i * 0.14}s`;
      wave.addEventListener('animationend', () => wave.remove());
      node.append(wave);
    }
  }

  return { sparkles, ripple };
})();
