/*
 * Draws the celestial parasol disc, the horse figure, sky nebulae & stardust, and the entrance animation.
 * Disc coordinates run from -500 to 500 with the parasol hub at 0,0.
 */
window.Celestial = (() => {
  const TAU = Math.PI * 2;
  const MOON = 88;
  const RIM = 440;
  const HUB = 30;

  // Seeded random, so the starfield is the same on every visit
  let seed = 23;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const round = (n) => Math.round(n * 100) / 100;
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const svg = (body) => `<svg viewBox="-500 -500 1000 1000">${body}</svg>`;
  const ring = (r, width, opacity, extra = '') =>
    `<circle r="${r}" fill="none" stroke="#F5D88B" stroke-width="${width}" opacity="${opacity}" ${extra}/>`;

  /* Catmull-Rom spline through a flat [x,y, x,y, ...] list */
  function smooth(flat, [ox, oy]) {
    const p = [];
    for (let i = 0; i < flat.length; i += 2) p.push([flat[i] - ox, flat[i + 1] - oy]);
    let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, e] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
      d += `C${round(b[0] + (c[0] - a[0]) / 6)} ${round(b[1] + (c[1] - a[1]) / 6)} ${round(c[0] - (e[0] - b[0]) / 6)} ${round(c[1] - (e[1] - b[1]) / 6)} ${c}`;
    }
    return d;
  }

  /* Four-pointed star */
  function starPath(r) {
    const k = r * 0.12;
    return `M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z`;
  }

  /* Clustered golden stardust ribbon along a cubic Bezier curve */
  function dustRibbon(p0, p1, p2, p3, count, spread) {
    const bez = (t, a, b, c, d) => {
      const m = 1 - t;
      return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
    };
    return times(count, () => {
      const t = random();
      const bx = bez(t, p0[0], p1[0], p2[0], p3[0]);
      const by = bez(t, p0[1], p1[1], p2[1], p3[1]);
      // Gaussian-like spread concentrated near the ribbon spine
      const offset = ((random() + random() + random()) / 3 - 0.5) * 2 * spread;
      const angle = random() * TAU;
      const x = round(bx + Math.cos(angle) * offset);
      const y = round(by + Math.sin(angle) * offset * 0.65);
      const roll = random();
      const fill = roll > 0.62 ? '#FFE8A3' : roll > 0.25 ? '#F5D88B' : '#D9A043';
      const r = round(0.45 + random() ** 2.4 * 1.45);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${round(0.28 + random() * 0.62)}"/>`;
    });
  }

  /* ---- Static disc: deep nocturnal jade-teal interior, golden stardust band, ribs, hub ---- */
  function base() {
    const specks = times(280, () => {
      const r = 20 + Math.sqrt(random()) * (RIM - 30);
      const a = random() * TAU;
      const pick = random();
      const fill = pick > 0.58 ? '#FFE8A3' : pick > 0.22 ? '#F5D88B' : '#FFF9DC';
      return `<circle cx="${round(r * Math.cos(a))}" cy="${round(r * Math.sin(a))}" r="${round(0.45 + random() ** 2.6 * 1.6)}" fill="${fill}" opacity="${round(0.25 + random() * 0.65)}"/>`;
    });
    // Diagonal golden stardust ribbon sweeping across the upper-right parasol interior
    const discRibbon = dustRibbon([120, -45], [220, -110], [310, -170], [415, -245], 115, 42)
      + dustRibbon([-310, -240], [-190, -155], [-95, -90], [20, -25], 65, 36);
    const ribs = times(8, (i) =>
      `<path transform="rotate(${i * 45 + 9})" d="M-1.5 ${-HUB}L-.7 ${-RIM}h1.4L1.5 ${-HUB}z" fill="url(#rib)"/>`);
    const hub = times(8, (i) => {
      const a = ((i * 45 + 9 - 90) / 360) * TAU;
      return `${round(HUB * Math.cos(a))},${round(HUB * Math.sin(a))} `;
    });
    return svg(`
      <defs>
        <radialGradient id="jade" cx=".64" cy=".36" r=".72">
          <stop offset="0" stop-color="#347460"/><stop offset=".28" stop-color="#255F4D"/>
          <stop offset=".64" stop-color="#194C3D"/><stop offset="1" stop-color="#123C30"/>
        </radialGradient>
        <linearGradient id="rib" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#FFE8A3" stop-opacity=".34"/><stop offset="1" stop-color="#F5D88B" stop-opacity=".24"/>
        </linearGradient>
        <filter id="disc-nebula-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="16"/>
        </filter>
        <clipPath id="disc-clip"><circle r="${RIM - 2}"/></clipPath>
      </defs>
      <circle r="${RIM}" fill="url(#jade)" opacity=".98"/>
      <g clip-path="url(#disc-clip)">
        <g filter="url(#disc-nebula-blur)" opacity=".3">
          <path d="M90 -30 C190 -90 290 -160 430 -255" fill="none" stroke="#DF9F38" stroke-width="34" stroke-linecap="round"/>
          <path d="M120 -45 C220 -110 310 -170 420 -245" fill="none" stroke="#F5D88B" stroke-width="14" stroke-linecap="round"/>
          <path d="M-320 -250 C-200 -165 -100 -95 20 -20" fill="none" stroke="#C98E32" stroke-width="28" stroke-linecap="round" opacity=".55"/>
        </g>
        ${discRibbon}
        ${specks}
      </g>
      ${ribs}
      ${ring(RIM, 2.3, 0.92)}${ring(RIM - 7, 0.9, 0.58)}
      ${ring(318, 0.75, 0.36)}${ring(312, 0.75, 0.25, 'stroke-dasharray="2 9"')}
      ${ring(196, 0.75, 0.36)}
      <polygon points="${hub}" fill="none" stroke="#FFE8A3" stroke-width="1.1" opacity=".5"/>
      <path d="${starPath(15)}" fill="#FFE8A3" opacity=".5"/>`);
  }

  /* ---- The full moon, in its own layer so star dust passes behind it ---- */
  const moon = () => svg(`
      <defs><radialGradient id="moon" cx=".42" cy=".38" r=".7">
        <stop offset="0" stop-color="#FFFDF2"/><stop offset=".52" stop-color="#FFF1BA"/><stop offset="1" stop-color="#F2CC6E"/>
      </radialGradient></defs>
      ${ring(MOON + 12, 0.95, 0.74)}${ring(MOON + 26, 0.7, 0.4)}
      <circle r="${MOON}" fill="url(#moon)" stroke="#FFF9DC" stroke-width="1.6"/>
      <g fill="#D9A441" opacity=".16"><circle cx="-26" cy="-22" r="24"/><circle cx="24" cy="18" r="32"/><circle cx="-30" cy="38" r="14"/><circle cx="36" cy="-36" r="11"/></g>`);

  /* ---- Rotating filigree band: deep jade-teal ring with gleaming warm-gold vine-scroll ---- */
  function filigree() {
    const count = 36;
    const r = 472;
    const vine = times(count, (i) => `<g transform="rotate(${i * (360 / count)}) translate(0 ${-r})">
      <path d="M-41 7C-22 9-24-13-6-13C9-13 12 6 0 7C-9 7-9-4-1-4M-6-13C16-15 18 5 41 7"/>
      <circle cx="20" cy="-9" r="1.8" fill="#FFE8A3" stroke="none"/></g>`);
    return svg(`<circle r="468" fill="none" stroke="#154335" stroke-width="56" opacity=".95"/>
      ${ring(454, 1.15, 0.86)}${ring(491, 1.6, 0.92)}${ring(496, 0.7, 0.6)}
      <g fill="none" stroke="#F8E2A2" stroke-width="1.35" stroke-linecap="round" opacity=".94">${vine}</g>`);
  }

  /* ---- Counter-rotating orbit: the moon's phases as golden beads on a thin ring ---- */
  function orbit() {
    const r = 540;
    const dot = '<circle r="3" fill="#FFE8A3" stroke="none"/>';
    const full = '<circle r="8"/>';
    const crescent = '<path d="M0-8A8 8 0 1 1 0 8A10.5 10.5 0 0 0 0-8z"/>';
    const phases = [[dot, 0], [crescent, 0], [full, 0], [crescent, 180], [dot, 0]];
    const beads = times(3, (g) => phases.map(([shape, turn], i) =>
      `<g transform="rotate(${g * 120 + (i - 2) * 5}) translate(0 ${-r}) rotate(${turn})">${shape}</g>`).join(''));
    const ticks = times(72, (i) => (i % 24 < 3 || i % 24 > 21 ? ''
      : `<path transform="rotate(${i * 5})" d="M0 ${-r - 3}V${-r - (i % 3 ? 7 : 13)}"/>`));
    return svg(`${ring(r, 0.95, 0.62)}
      <g stroke="#F5D88B" stroke-width=".9" opacity=".58">${ticks}</g>
      <g fill="#FFF9DC" stroke="#C98E32" stroke-width="1.2">${beads}</g>`);
  }

  /* ---- Xiangyun: warm sunlit champagne-gold curled clouds framing the parasol rim ---- */
  function clouds() {
    let spiral = '';
    for (let i = 0; i <= 50; i++) {
      const a = i / 50;
      const t = -Math.PI / 2 - (1 - a) * TAU * 1.6;
      const r = 3 + 27 * a;
      spiral += `${i ? 'L' : 'M'}${round(r * Math.cos(t))} ${round(r * Math.sin(t))}`;
    }
    const cloud = `<g id="cloud">
      <path d="M300-20C230 14 150 16 104 18C100 36 76 44 58 36C44 50 10 52-12 40C-46 34-54 0-38-20C-28-42 4-48 24-34C30-54 58-62 74-46C92-44 98-24 86-14C150-2 230-4 300-20Z" fill="url(#cloud-fill)" stroke="#FFF7D6" stroke-width="1.5" stroke-opacity=".9"/>
      <path d="${spiral}C46-30 66 4 210-4" fill="none" stroke="#FFE8A3" stroke-width="1.25" stroke-opacity=".86"/>
      <path d="M40-32C42-50 68-48 66-36C64-27 53-29 55-36M60 32C74 36 92 28 84 18C78 12 69 18 73 25" fill="none" stroke="#F5D88B" stroke-width="1.05" stroke-opacity=".65"/></g>`;
    const places = [
      [200, 552, 0.95, 0], [181, 575, 0.62, 10], [166, 556, 0.9, 0], [146, 590, 0.7, 12],
      [131, 562, 1.05, 0], [110, 590, 0.7, 10], [92, 560, 0.95, 0], [72, 580, 0.7, 8], [226, 560, 0.9, 0], [252, 570, 0.9, 0],
      [282, 590, 1.1, 0], [322, 570, 1, 0], [2, 580, 1.1, 0], [42, 570, 1, 0],
    ];
    const placed = places.map(([a, r, s, tilt]) =>
      `<use href="#cloud" transform="rotate(${a}) translate(${r} 0) rotate(${90 + tilt}) scale(${s})"/>`).join('');
    return svg(`<defs><linearGradient id="cloud-fill">
        <stop offset="0" stop-color="#F7DF9E" stop-opacity=".5"/><stop offset=".5" stop-color="#E8C678" stop-opacity=".28"/><stop offset="1" stop-color="#F5D88B" stop-opacity=".06"/>
      </linearGradient>${cloud}</defs>${placed}`);
  }

  /* Fine golden star dust; three flat sheets slowly orbiting the moon */
  const dust = () => times(3, () => `<div class="dust">${svg(times(115, () => {
    const r = 20 + Math.sqrt(random()) * (RIM - 30);
    const a = random() * TAU;
    const at = `${round(r * Math.cos(a))} ${round(r * Math.sin(a))}`;
    const roll = random();
    return roll > 0.85
      ? `<path transform="translate(${at})" d="${starPath(3.2 + random() * 4.2)}" fill="#FFF9DC" opacity=".94"/>`
      : `<circle transform="translate(${at})" r="${round(0.45 + random() * 0.95)}" fill="${roll > 0.4 ? '#FFE8A3' : '#F5D88B'}" opacity="${round(0.4 + random() * 0.56)}"/>`;
  }))}</div>`);

  /* Twinkling points in six groups, so only six things animate rather than one per star */
  const twinkles = () => times(6, (g) => `<div class="twinkles" style="animation-duration:${2.6 + g * 0.7}s;animation-delay:${-g * 1.1}s">${times(9, () => {
    const r = 4 + Math.sqrt(random()) * 38;
    const a = random() * TAU;
    return `<i class="twinkle" style="left:${round(50 + r * Math.cos(a))}%;top:${round(50 + r * Math.sin(a))}%;scale:${round(0.5 + random() * 0.85)}"></i>`;
  })}</div>`);

  function draw(disc) {
    const { centre, moon: at, discSpan } = window.HORSE;
    disc.style.setProperty('--moon-x', `${((at[0] - centre[0]) / discSpan) * 100}%`);
    disc.style.setProperty('--moon-y', `${((at[1] - centre[1]) / discSpan) * 100}%`);
    disc.innerHTML = `
      <div class="disc__backlight"></div>
      <div class="disc__clouds">${clouds()}</div>
      <div class="disc__base">${base()}</div>
      <div class="disc__rings">
        <div class="disc__filigree">${filigree()}</div>
        <div class="disc__orbit">${orbit()}</div>
      </div>
      <div class="disc__halo"></div>
      <div class="disc__stars">${dust()}${twinkles()}</div>
      <div class="disc__moon">${moon()}</div>`;
  }

  /* ---- Sweeping celadon cloud banks & warm golden stardust rivers across the jade sky ---- */
  function drawSkyDust(el) {
    if (!el) return;
    // Soft procedural SVG celadon/turquoise cloud wisps + golden amber stardust nebula ribbons
    const upperGold = dustRibbon([30, 320], [160, 175], [310, 225], [470, 75], 165, 58);
    const lowerGold = dustRibbon([40, 880], [210, 755], [370, 735], [565, 785], 175, 62);
    const nebula = `<svg class="sky__nebula" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id="sky-wisp-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="28"/>
        </filter>
        <filter id="sky-gold-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18"/>
        </filter>
      </defs>
      <g filter="url(#sky-wisp-blur)">
        <path d="M-40 310 C120 220 270 330 470 210 C570 150 610 70 670 -20" fill="none" stroke="#4D8E79" stroke-width="110" stroke-linecap="round" opacity=".28"/>
        <path d="M-20 820 C160 680 340 660 540 740 C660 790 740 880 860 950" fill="none" stroke="#529A83" stroke-width="135" stroke-linecap="round" opacity=".36"/>
        <path d="M120 940 C260 850 420 840 600 910" fill="none" stroke="#62AC94" stroke-width="90" stroke-linecap="round" opacity=".26"/>
      </g>
      <g filter="url(#sky-gold-blur)">
        <path d="M35 315 C160 175 310 225 465 80" fill="none" stroke="#D99B38" stroke-width="34" stroke-linecap="round" opacity=".32"/>
        <path d="M60 295 C175 190 305 215 450 95" fill="none" stroke="#F5D88B" stroke-width="12" stroke-linecap="round" opacity=".26"/>
        <path d="M55 865 C215 755 370 735 555 785" fill="none" stroke="#D99B38" stroke-width="36" stroke-linecap="round" opacity=".32"/>
        <path d="M90 845 C235 765 375 745 535 780" fill="none" stroke="#F5D88B" stroke-width="12" stroke-linecap="round" opacity=".28"/>
      </g>
      ${upperGold}
      ${lowerGold}
    </svg>`;

    const layer = (cls, count) => {
      const specks = times(count, () => {
        const x = round(random() * 1600);
        const y = round(random() * 1000);
        const roll = random();
        const fill = roll > 0.6 ? '#FFE8A3' : roll > 0.25 ? '#F5D88B' : '#FFF9DC';
        return roll > 0.94
          ? `<path transform="translate(${x} ${y})" d="${starPath(3 + random() * 4)}" fill="#FFF9DC" opacity="${round(0.42 + random() * 0.45)}"/>`
          : `<circle cx="${x}" cy="${y}" r="${round(0.55 + random() ** 2.4 * 1.5)}" fill="${fill}" opacity="${round(0.24 + random() * 0.58)}"/>`;
      });
      return `<svg class="sky__dust-layer ${cls}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${specks}</svg>`;
    };

    const glints = times(14, () => {
      const x = round(3 + random() * 48);
      const y = round(6 + random() * 88);
      const s = round(5.5 + random() * 6.5);
      return `<i class="sky__twinkle" style="left:${x}%;top:${y}%;--s:${s}px;--t:${round(3.4 + random() * 4.2)}s;--delay:${round(-random() * 6)}s"></i>`;
    });

    el.innerHTML = nebula + layer('sky__dust-layer--a', 110) + layer('sky__dust-layer--b', 80) + glints;
  }

  /* ---- Zibai's horse, plus highlight star glints and phone star-lines ---- */
  function drawFigure(el, stars, edges) {
    const { centre, strokes, clouds, body, flowing } = window.HORSE;
    const cloud = (i) => (clouds.includes(i) ? ' class="is-cloud"' : '');
    const at = ([x, y]) => [x - centre[0], y - centre[1]];
    const curves = strokes.map((s) => smooth(s, centre));
    const outline = curves.map((d, i) =>
      `<path${cloud(i)} pathLength="1" style="--d:${round(i / strokes.length)}" d="${d}"/>`).join('');
    // Crisp 4-point star glints perched on select horse stroke tips
    const glintIndices = [0, 5, 11, 17, 23, 30, 36, 41].filter((idx) => idx < strokes.length);
    const glints = glintIndices.map((idx, g) => {
      const s = strokes[idx];
      const [gx, gy] = at([s[s.length - 2], s[s.length - 1]]);
      return `<svg style="--g:${g};left:${round(50 + gx / 4)}%;top:${round(50 + gy / 4)}%" viewBox="-12 -12 24 24"><path d="${starPath(2.8 + (g % 3) * 0.9)}"/></svg>`;
    }).join('');
    const lines = edges.map(([a, b]) => {
      const [p, q] = [at(stars[a]), at(stars[b])];
      return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
    }).join('');
    const points = stars.map((s, i) => `<path transform="translate(${at(s)})" d="${starPath(i ? 9 : 16)}"/>`).join('');
    const layer = (name, body) => `<svg class="${name}" viewBox="-200 -200 400 400">${body}</svg>`;
    const curvePaths = curves.map((d, i) => `<path${cloud(i)} d="${d}"/>`).join('');
    const moonlit = `<defs><linearGradient id="horse-light" x1=".75" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#FFF7D2" stop-opacity=".62"/><stop offset=".45" stop-color="#CDEBD6" stop-opacity=".4"/><stop offset="1" stop-color="#FFE9AE" stop-opacity=".42"/></linearGradient></defs>
      ${flowing.map((s) => `<path d="${smooth(s, centre)}Z" opacity=".5"/>`).join('')}<path d="${smooth(body, centre)}Z"/>`;
    el.innerHTML = `
      <div class="figure__light">${layer('figure__body', moonlit)}${layer('figure__glow', `
        <defs>
          <filter id="horse-glow-outer" filterUnits="userSpaceOnUse" x="-230" y="-230" width="460" height="460">
            <feGaussianBlur stdDeviation="3.4" result="mid"/>
            <feGaussianBlur in="SourceGraphic" stdDeviation="7.2" result="far"/>
            <feMerge><feMergeNode in="far"/><feMergeNode in="mid"/></feMerge>
          </filter>
          <filter id="horse-glow-inner" filterUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440">
            <feGaussianBlur stdDeviation="1.1" result="near"/>
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="soft"/>
            <feMerge><feMergeNode in="soft"/><feMergeNode in="near"/></feMerge>
          </filter>
        </defs>
        <g class="figure__glow-outer" filter="url(#horse-glow-outer)">${curvePaths}</g>
        <g class="figure__glow-inner" filter="url(#horse-glow-inner)">${curvePaths}</g>`)}</div>
      ${layer('', `<g class="figure__outline">${outline}</g><g class="figure__stars">${lines}${points}</g>`)}
      <div class="figure__glints">${glints}</div>`;
  }

  /* ---- Entrance: four tapered arcs of light spiral into the core ---- */
  function arcShape(from, to, fat) {
    const outer = [];
    const inner = [];
    for (let i = 0; i <= 40; i++) {
      const t = from + (to - from) * (i / 40);
      const r = MOON * 0.7 + 620 * t ** 1.15;
      const a = t * 2.3;
      const half = (1.5 + 15 * t) * fat * Math.min(1, i / 6 + 0.15, (40 - i) / 14 + 0.04);
      outer.push(`${round((r + half) * Math.cos(a))} ${round((r + half) * Math.sin(a))}`);
      inner.unshift(`${round((r - half) * Math.cos(a))} ${round((r - half) * Math.sin(a))}`);
    }
    return `M${outer.join('L')}L${inner.join('L')}Z`;
  }

  const DURATION = 1600;
  const ARRIVAL = 0.86; // the moment the light becomes the moon

  function enter(disc, onArrive) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onArrive();
    const layer = document.createElement('div');
    layer.className = 'disc__arcs';
    // The glow is its own drawing, so it can be blurred once as a whole
    const arcs = (extra = '') => svg(`<g>${times(4, (i) => `<path transform="rotate(${i * 90})"/>`)}</g>${extra}`);
    layer.innerHTML = arcs() + arcs('<circle r="0" fill="#FFF7D6"/>');
    disc.append(layer);
    const spins = layer.querySelectorAll('g');
    const core = layer.querySelector('circle');

    let arrived = false;
    const arrive = () => { if (!arrived) { arrived = true; onArrive(); } };
    // Also covers tabs opened in the background, where animation frames are paused
    setTimeout(() => { arrive(); layer.remove(); }, DURATION + 900);

    let start;
    requestAnimationFrame(function frame(now) {
      start ??= now;
      const p = Math.min(1, (now - start) / DURATION);
      const head = 1 - Math.min(1, p / 0.72) ** 1.5;
      const tail = 1 - Math.max(0, (p - 0.34) / 0.66) ** 1.7;
      [3.4, 1].forEach((fat, i) => {
        const shape = arcShape(head, tail, fat);
        spins[i].setAttribute('transform', `rotate(${p * p * 130})`);
        for (const path of spins[i].children) path.setAttribute('d', shape);
      });
      core.setAttribute('r', MOON * Math.max(0, (p - 0.5) / 0.5) ** 2);
      if (p > ARRIVAL) arrive();
      if (p < 1) requestAnimationFrame(frame);
      else layer.animate({ opacity: [1, 0] }, { duration: 600, fill: 'forwards' });
    });
  }

  /* ---- Cloud Sanctuary: parallax cloud veil for ascent/descent ---- */
  function drawCloudVeil(veil) {
    const cloudSvg = (cls, body) =>
      `<svg class="${cls}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;

    if (veil) {
      veil.innerHTML = `
        <div class="cloud-veil__layer cloud-veil__layer--far">${cloudSvg('cloud-veil__svg', `
          <defs>
            <radialGradient id="cv-puff-a" cx="50%" cy="50%" r="50%">
              <stop offset="0" stop-color="#69B39A" stop-opacity=".46"/>
              <stop offset=".52" stop-color="#276854" stop-opacity=".26"/>
              <stop offset="1" stop-color="#144234" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="cv-gold-mist" cx="50%" cy="50%" r="50%">
              <stop offset="0" stop-color="#F5D88B" stop-opacity=".22"/>
              <stop offset=".55" stop-color="#C98E32" stop-opacity=".1"/>
              <stop offset="1" stop-color="#144234" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="cv-band-far" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0" stop-color="#76BCA4" stop-opacity=".36"/>
              <stop offset=".45" stop-color="#357A64" stop-opacity=".44"/>
              <stop offset=".82" stop-color="#1E5B48" stop-opacity=".18"/>
              <stop offset="1" stop-color="#144234" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <ellipse cx="320" cy="460" rx="540" ry="270" fill="url(#cv-puff-a)"/>
          <ellipse cx="1240" cy="420" rx="560" ry="280" fill="url(#cv-puff-a)"/>
          <ellipse cx="800" cy="470" rx="640" ry="240" fill="url(#cv-gold-mist)"/>
          <path fill="url(#cv-band-far)" d="M-80 480C80 390 260 390 420 436C560 330 760 330 900 424C1040 340 1240 348 1380 432C1490 392 1580 404 1680 468L1680 790C1420 740 1140 790 820 760C520 790 220 740 -80 780Z"/>
        `)}</div>
        <div class="cloud-veil__layer cloud-veil__layer--mid">${cloudSvg('cloud-veil__svg', `
          <defs>
            <linearGradient id="cv-band-mid" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0" stop-color="#A6DDCA" stop-opacity=".48"/>
              <stop offset=".38" stop-color="#458D76" stop-opacity=".58"/>
              <stop offset=".78" stop-color="#1C5745" stop-opacity=".22"/>
              <stop offset="1" stop-color="#144234" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="cv-gold-mid" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0" stop-color="#D99B38" stop-opacity="0"/>
              <stop offset=".16" stop-color="#FFE8A3" stop-opacity=".76"/>
              <stop offset=".5" stop-color="#FFF9DC" stop-opacity=".92"/>
              <stop offset=".84" stop-color="#FFE8A3" stop-opacity=".76"/>
              <stop offset="1" stop-color="#D99B38" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path fill="url(#cv-band-mid)" d="M-80 460C60 368 230 362 380 416C500 302 710 296 846 392C980 296 1190 306 1320 408C1450 356 1560 374 1680 444L1680 800C1420 740 1160 790 880 748C600 796 300 744 -80 790Z"/>
          <path fill="none" stroke="#E2A43A" stroke-width="6" stroke-linecap="round" opacity=".28" d="M40 420C156 364 276 372 380 416C500 302 710 296 846 392C980 296 1190 306 1320 408C1420 368 1510 376 1580 414"/>
          <path fill="none" stroke="url(#cv-gold-mid)" stroke-width="2.1" stroke-linecap="round" d="M40 420C156 364 276 372 380 416C500 302 710 296 846 392C980 296 1190 306 1320 408C1420 368 1510 376 1580 414"/>
          <path fill="none" stroke="url(#cv-gold-mid)" stroke-width="1.6" stroke-linecap="round" opacity=".82" d="M560 426C598 390 654 396 658 428C662 452 632 460 624 442M1050 420C1012 386 958 394 956 426C954 450 984 458 992 440"/>
        `)}</div>
        <div class="cloud-veil__layer cloud-veil__layer--near">${cloudSvg('cloud-veil__svg', `
          <defs>
            <radialGradient id="cv-puff-near" cx="50%" cy="50%" r="50%">
              <stop offset="0" stop-color="#D9F0E2" stop-opacity=".42"/>
              <stop offset=".48" stop-color="#5AA58C" stop-opacity=".28"/>
              <stop offset="1" stop-color="#1E5B48" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="cv-gold-near" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0" stop-color="#FFE8A3" stop-opacity="0"/>
              <stop offset=".22" stop-color="#FFF9DC" stop-opacity=".82"/>
              <stop offset=".78" stop-color="#FFE8A3" stop-opacity=".78"/>
              <stop offset="1" stop-color="#F5D88B" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <ellipse cx="220" cy="490" rx="480" ry="230" fill="url(#cv-puff-near)"/>
          <ellipse cx="810" cy="440" rx="540" ry="250" fill="url(#cv-puff-near)"/>
          <ellipse cx="1390" cy="500" rx="480" ry="230" fill="url(#cv-puff-near)"/>
          <path fill="none" stroke="#E5A83C" stroke-width="6.5" stroke-linecap="round" opacity=".26" d="M-20 532C140 448 310 444 456 498C580 398 760 396 894 472C1028 400 1200 412 1340 492C1450 452 1540 464 1620 506"/>
          <path fill="none" stroke="url(#cv-gold-near)" stroke-width="2.2" stroke-linecap="round" d="M-20 532C140 448 310 444 456 498C580 398 760 396 894 472C1028 400 1200 412 1340 492C1450 452 1540 464 1620 506"/>
        `)}</div>`;
    }
  }

  return { draw, drawSkyDust, drawFigure, drawCloudVeil, enter, starPath, ARRIVAL: (DURATION * ARRIVAL) / 1000 };
})();
