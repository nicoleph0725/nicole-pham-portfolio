/* Wires the scene together: nodes, star-lines, panel state, sound toggle. */
(() => {
  let started = false;
  function build() {
  if (started) return;
  started = true;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const sections = window.PORTFOLIO;
  const map = $('constellation');
  const panel = $('panel');
  const panelParts = { title: $('panel-title'), icon: $('panel-icon'), body: $('panel-body'), scroll: $('panel-scroll') };
  const narrow = matchMedia('(max-width: 860px) and (max-aspect-ratio: 1/1), (max-aspect-ratio: 4/5)');
  const touch = matchMedia('(hover: none), (pointer: coarse)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // How the six stars connect in Zibai's constellation (indexes into content.js)
  const STAR_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 4], [4, 5]];

  let active = -1;

  /* ---- Nodes ---- */
  function make(tag, className) {
    const el = document.createElement(tag);
    el.className = className;
    return el;
  }

  /* Multi-layered SVG feGaussianBlur golden halo for each constellation emblem */
  function haloSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'node__glow-svg');
    svg.setAttribute('viewBox', '-100 -100 200 200');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
      <g filter="url(#node-glow)">
        <circle r="44" fill="#DF9E2F" opacity=".58"/>
        <circle r="35" fill="none" stroke="#FFE8A3" stroke-width="8.5" opacity=".92"/>
        <circle r="31" fill="none" stroke="#FFF9DC" stroke-width="3.5" opacity=".98"/>
      </g>`;
    return svg;
  }

  /* Ornate faceted golden medallion frame: octagonal gem facets, double white-gold rings, and cardinal 4-point star studs */
  function frameSvg(i) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'node__frame');
    svg.setAttribute('viewBox', '-64 -64 128 128');
    svg.setAttribute('aria-hidden', 'true');
    const oct = (r, shift = 22.5) => Array.from({ length: 8 }, (_, k) => {
      const a = ((k * 45 + shift) * Math.PI) / 180;
      return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
    }).join(' ');
    const facets = Array.from({ length: 8 }, (_, k) => {
      const a1 = ((k * 45) * Math.PI) / 180;
      const a2 = (((k + 1) * 45) * Math.PI) / 180;
      const p1 = `${(44 * Math.cos(a1)).toFixed(1)} ${(44 * Math.sin(a1)).toFixed(1)}`;
      const p2 = `${(44 * Math.cos(a2)).toFixed(1)} ${(44 * Math.sin(a2)).toFixed(1)}`;
      return `<path d="M0 0L${p1}L${p2}Z" fill="${k % 2 ? '#FFF7D6' : '#6E3C06'}" opacity="${k % 2 ? '.22' : '.16'}"/>`;
    }).join('');
    const star = window.Celestial.starPath(7.5);
    const studs = [0, 90, 180, 270].map((deg) =>
      `<g transform="rotate(${deg}) translate(0 -51)"><path d="${star}" fill="#FFFDF4"/></g>`).join('');
    const diagDots = [45, 135, 225, 315].map((deg) =>
      `<circle transform="rotate(${deg}) translate(0 -51)" r="2.2" fill="#FFE8A3"/>`).join('');
    svg.innerHTML = `
      <defs><clipPath id="emblem-clip-${i}"><circle r="44"/></clipPath></defs>
      <g clip-path="url(#emblem-clip-${i})">${facets}</g>
      <polygon points="${oct(42, 22.5)}" fill="none" stroke="#FFE8A3" stroke-width="1.2" opacity=".72"/>
      <polygon points="${oct(35, 0)}" fill="none" stroke="#FFF7D6" stroke-width=".85" opacity=".48"/>
      <circle r="45.5" fill="none" stroke="#FFF9DC" stroke-width="1.5" opacity=".92"/>
      <circle r="51" fill="none" stroke="#FFE8A3" stroke-width="1.15" opacity=".78"/>
      ${studs}${diagDots}`;
    return svg;
  }

  /* Crisp 4-point star sparkles scattered around a node's rim, each on its own rhythm */
  function sparks(i) {
    return Array.from({ length: 7 }, (_, n) => {
      const spark = make('span', 'node__spark');
      const angle = i * 0.72 + n * 2.4; // golden angle, so they never line up
      const reach = 0.6 + ((n * 37 + i * 13) % 34) / 100;
      spark.style.cssText = `--sx:${(0.5 + reach * Math.cos(angle)).toFixed(3)};--sy:${(0.5 + reach * Math.sin(angle)).toFixed(3)};`
        + `--s:${10 + ((n * 5 + i * 3) % 11)}px;--t:${(2.4 + ((n * 7 + i) % 5) * 0.45).toFixed(1)}s;--delay:${(-(n * 0.85 + i * 0.4)).toFixed(1)}s`;
      return spark;
    });
  }

  /*
   * The name on a misty jade-celadon cloud-silk ribbon that twirls around the star's rim.
   * Split into back (behind the medallion) and front (across its outer edge, clear of the icon)
   * so the wrap has real depth. Drawn in 100-unit star coordinates around (0,0), in a square so it can spin.
   * The drawing itself never changes: only transforms and opacity move, which the GPU handles alone.
   */
  function nameSilk(section, i) {
    const side = section.silk || 'below';
    const above = side === 'above';
    const ns = 'http://www.w3.org/2000/svg';
    const layer = (cls) => {
      const el = make('span', `silk ${cls}`);
      el.dataset.side = side;
      el.setAttribute('aria-hidden', 'true'); // the button itself carries the name
      const spin = make('span', 'silk__spin');
      const svg = document.createElementNS(ns, 'svg');
      spin.append(svg);
      if (cls === 'silk--front') { // the front pass is also wiped into view as it turns
        const wipe = make('span', 'silk__wipe');
        wipe.append(spin);
        el.append(wipe);
      } else el.append(spin);
      return { el, svg };
    };
    const back = layer('silk--back');
    const front = layer('silk--front');

    function draw(textWidth) {
      const h = Math.max(48, Math.round(textWidth / 2 + 10));
      const lx = -(h + 8);
      const rx = h + 8;
      const span = Math.max(172, 2 * (h + 58));
      const box = `${-span / 2} ${-span / 2} ${span} ${span}`;
      const flip = above ? ' transform="scale(1 -1)"' : '';
      [back, front].forEach(({ el, svg }) => {
        el.style.setProperty('--span', span);
        svg.setAttribute('viewBox', box);
      });

      // Back pass: hugs the circular rim tightly (independent of word width) and tucks deep behind the medallion
      const backCloud = 'M 66 -14 C 60 -36, 46 -50, 34 -52 C 26 -64, 4 -68, -14 -60 C -34 -62, -56 -48, -62 -28'
        + ' C -72 -12, -68 18, -52 38 C -42 42, -32 34, -30 22 C -32 2, -26 -24, -8 -30 C 14 -34, 34 -24, 48 -10 Z';
      const backVeil = 'M 60 -18 C 44 -50, 2 -60, -42 -46 C -62 -34, -64 4, -50 36'
        + ' C -42 36, -34 28, -32 20 C -34 0, -28 -26, -6 -34 C 18 -38, 42 -28, 60 -18 Z';
      const backHem = 'M 58 -20 C 42 -50, 2 -59, -42 -45 C -60 -33, -62 4, -50 34';
      const backCurl = 'M 34 -48 C 48 -55, 62 -46, 56 -35 C 51 -27, 42 -30, 45 -37';

      back.svg.innerHTML = `
        <defs>
          <linearGradient id="sb-mist-${i}" gradientUnits="userSpaceOnUse" x1="66" y1="-22" x2="-60" y2="38">
            <stop offset="0" stop-color="#FFF8E2" stop-opacity="0"/>
            <stop offset=".22" stop-color="#CBECE2" stop-opacity=".61"/>
            <stop offset=".58" stop-color="#5AA88D" stop-opacity=".76"/>
            <stop offset=".84" stop-color="#2C755D" stop-opacity=".76"/>
            <stop offset="1" stop-color="#9BD7C2" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="sb-veil-${i}" gradientUnits="userSpaceOnUse" x1="60" y1="-20" x2="-52" y2="36">
            <stop offset="0" stop-color="#BBE5D7" stop-opacity="0"/>
            <stop offset=".26" stop-color="#48967C" stop-opacity=".65"/>
            <stop offset=".64" stop-color="#1E5F4A" stop-opacity=".83"/>
            <stop offset="1" stop-color="#4B9A7F" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="sb-gold-${i}" gradientUnits="userSpaceOnUse" x1="60" y1="-22" x2="-52" y2="34">
            <stop offset="0" stop-color="#FFE8A3" stop-opacity="0"/>
            <stop offset=".24" stop-color="#F5D88B" stop-opacity=".68"/>
            <stop offset=".78" stop-color="#FFE8A3" stop-opacity=".72"/>
            <stop offset="1" stop-color="#F5D88B" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g${flip}>
          <path fill="url(#sb-mist-${i})" d="${backCloud}"/>
          <path fill="url(#sb-veil-${i})" d="${backVeil}"/>
          <path class="silk__hem" stroke="url(#sb-gold-${i})" d="${backHem}"/>
          <path class="silk__swirl" stroke="url(#sb-gold-${i})" d="${backCurl}" opacity=".58"/>
        </g>`;

      // Front pass: soft translucent cloud mist cradling the name, fading to wisps with curled xiangyun ends
      const frontCloud = `M ${lx - 24} 28 C ${lx - 30} 40, ${lx - 18} 56, ${lx - 4} 57`
        + ` C ${lx + 6} 64, ${-Math.round(h * 0.4)} 74, 0 76 C ${Math.round(h * 0.4)} 74, ${rx - 4} 64, ${rx + 8} 56`
        + ` C ${rx + 26} 48, ${rx + 42} 28, ${rx + 46} -2 C ${rx + 34} 14, ${rx + 20} 23, ${rx + 6} 26`
        + ` C ${rx - 6} 34, ${Math.round(h * 0.35)} 40, 0 40 C ${-Math.round(h * 0.35)} 40, ${lx + 6} 33, ${lx - 4} 25`
        + ` C ${lx - 13} 21, ${lx - 20} 22, ${lx - 24} 28 Z`;
      const frontRibbon = `M ${lx - 12} 31 Q 0 54 ${rx + 6} 30`
        + ` C ${rx + 20} 24, ${rx + 32} 14, ${rx + 40} 0 C ${rx + 30} 24, ${rx + 18} 44, ${rx + 6} 52`
        + ` Q 0 88 ${lx - 10} 52 C ${lx - 20} 46, ${lx - 20} 36, ${lx - 12} 31 Z`;
      const frontHemTop = `M ${lx - 8} 32 Q 0 55 ${rx + 6} 31 C ${rx + 18} 25, ${rx + 28} 15, ${rx + 36} 3`;
      const frontHemBot = `M ${lx - 12} 52 Q 0 86 ${rx + 6} 51 C ${rx + 20} 43, ${rx + 32} 28, ${rx + 40} 9`;
      const leftCurl = `M ${lx - 4} 48 C ${lx - 16} 46, ${lx - 22} 35, ${lx - 13} 28 C ${lx - 6} 24, ${lx - 1} 30, ${lx - 6} 35`;
      const rightCurl = `M ${rx + 2} 45 C ${rx + 15} 40, ${rx + 24} 29, ${rx + 23} 19 C ${rx + 22} 12, ${rx + 13} 13, ${rx + 14} 20 C ${rx + 15} 24, ${rx + 19} 23, ${rx + 18} 20`;
      const rightWisp = `M ${rx + 10} 49 C ${rx + 26} 45, ${rx + 40} 33, ${rx + 45} 15`;
      const textArc = above
        ? `M ${-h} -33 Q 0 -63 ${h} -33`
        : `M ${-h} 44.5 Q 0 74.5 ${h} 44.5`;

      front.svg.innerHTML = `
        <defs>
          <linearGradient id="sf-cloud-${i}" gradientUnits="userSpaceOnUse" x1="${lx - 28}" y1="0" x2="${rx + 46}" y2="0">
            <stop offset="0" stop-color="#FFF9E6" stop-opacity="0"/>
            <stop offset=".14" stop-color="#D2F1E7" stop-opacity=".32"/>
            <stop offset=".34" stop-color="#5EB094" stop-opacity=".34"/>
            <stop offset=".66" stop-color="#5EB094" stop-opacity=".34"/>
            <stop offset=".86" stop-color="#D2F1E7" stop-opacity=".3"/>
            <stop offset="1" stop-color="#FFF9E6" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="sf-core-${i}" gradientUnits="userSpaceOnUse" cx="0" cy="56" r="${h + 18}" gradientTransform="translate(0 56) scale(1 ${(23 / (h + 18)).toFixed(3)}) translate(0 -56)">
            <stop offset="0" stop-color="#104030" stop-opacity=".72"/>
            <stop offset=".58" stop-color="#185440" stop-opacity=".64"/>
            <stop offset=".82" stop-color="#2E765E" stop-opacity=".36"/>
            <stop offset="1" stop-color="#A8DACB" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="sf-veil-${i}" gradientUnits="userSpaceOnUse" x1="${lx - 18}" y1="0" x2="${rx + 40}" y2="0">
            <stop offset="0" stop-color="#FFF8E4" stop-opacity="0"/>
            <stop offset=".16" stop-color="#A5D9C9" stop-opacity=".24"/>
            <stop offset=".5" stop-color="#2A745B" stop-opacity=".3"/>
            <stop offset=".84" stop-color="#A5D9C9" stop-opacity=".24"/>
            <stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="sf-gold-${i}" gradientUnits="userSpaceOnUse" x1="${lx - 14}" y1="0" x2="${rx + 42}" y2="0">
            <stop offset="0" stop-color="#FFE8A3" stop-opacity="0"/>
            <stop offset=".16" stop-color="#F5D88B" stop-opacity=".68"/>
            <stop offset=".5" stop-color="#FFE8A3" stop-opacity=".8"/>
            <stop offset=".82" stop-color="#F5D88B" stop-opacity=".62"/>
            <stop offset="1" stop-color="#FFF9DC" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="sf-wisp-${i}" gradientUnits="userSpaceOnUse" x1="${rx + 8}" y1="49" x2="${rx + 45}" y2="14">
            <stop offset="0" stop-color="#F4FBEF" stop-opacity=".58"/>
            <stop offset=".6" stop-color="#DFF5EC" stop-opacity=".3"/>
            <stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/>
          </linearGradient>
          <path id="sf-text-${i}" d="${textArc}"/>
        </defs>
        <g${flip}>
          <path fill="url(#sf-cloud-${i})" d="${frontCloud}"/>
          <path fill="url(#sf-veil-${i})" d="${frontRibbon}"/>
          <ellipse cx="0" cy="56" rx="${h + 18}" ry="23" fill="url(#sf-core-${i})"/>
          <path class="silk__hem" stroke="url(#sf-gold-${i})" d="${frontHemTop}"/>
          <path class="silk__hem" stroke="url(#sf-gold-${i})" d="${frontHemBot}" opacity=".8"/>
          <path class="silk__swirl" stroke="#F4FBEF" d="${leftCurl}" opacity=".56"/>
          <path class="silk__swirl" stroke="#F4FBEF" d="${rightCurl}" opacity=".62"/>
          <path class="silk__swirl" stroke="url(#sf-wisp-${i})" d="${rightWisp}"/>
        </g>
        <text class="silk__name"><textPath href="#sf-text-${i}" startOffset="50%" text-anchor="middle"></textPath></text>`;
      front.svg.querySelector('textPath').textContent = section.label;
    }

    // Fit the silk to the word, and again once the brush font has arrived
    const fit = () => {
      const layers = [back.el, front.el];
      layers.forEach((el) => el.classList.add('is-fitting')); // on phones the silk is otherwise only there while it shows
      draw(130);
      draw(front.svg.querySelector('text').getComputedTextLength());
      layers.forEach((el) => el.classList.remove('is-fitting'));
    };
    requestAnimationFrame(fit);
    document.fonts.addEventListener('loadingdone', fit);
    return [back.el, front.el];
  }

  const nodes = sections.map((section, i) => {
    const [cx, cy] = window.HORSE.centre;
    const button = make('button', 'node');
    button.type = 'button';
    button.setAttribute('aria-label', section.label);
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'panel');
    // The figure's 400-unit viewBox fills the map, so 4 units = 1%
    button.style.cssText = `--i:${i};--x:${(section.star[0] - cx) / 4};--y:${(section.star[1] - cy) / 4}`;

    const icon = make('img', 'node__icon');
    icon.src = section.icon;
    icon.alt = '';
    icon.draggable = false;
    const emblem = make('span', 'node__emblem');
    emblem.append(frameSvg(i), icon);
    const halo = make('span', 'node__halo');
    halo.append(haloSvg());
    const [silkBack, silkFront] = nameSilk(section, i);
    button.append(make('span', 'node__burst'), halo, silkBack, emblem, ...sparks(i), silkFront);
    // Phones: a small handwritten name, as on an old star chart, until the silk wraps round it
    const chart = make('span', 'node__name');
    chart.textContent = section.label;
    chart.dataset.side = section.silk || 'below';
    chart.setAttribute('aria-hidden', 'true');
    button.append(chart);

    // Only a real mouse hovers. On a phone, hover effects can swallow the first tap.
    button.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      button.classList.add('is-hovered');
      highlight(i, true);
    });
    button.addEventListener('pointerleave', () => {
      button.classList.remove('is-hovered');
      highlight(i, false);
    });
    button.addEventListener('click', () => { if (active < 0) open(i); });

    const li = document.createElement('li');
    li.append(button);
    $('nodes').append(li);
    return button;
  });

  /* ---- Star-lines, measured from wherever the nodes actually sit ---- */
  function centreOf(node) {
    const size = node.querySelector('.node__emblem').offsetWidth;
    let x = size / 2;
    let y = size / 2;
    for (let el = node; el && el !== map; el = el.offsetParent) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    return { x, y, r: size / 2 + Math.max(4, size * 0.1) };
  }

  function drawLines() {
    const points = nodes.map(centreOf);
    const lines = STAR_LINES.map(([a, b]) => {
      const [p, q] = [points[a], points[b]];
      const length = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const [ux, uy] = [(q.x - p.x) / length, (q.y - p.y) / length];
      return {
        a, b,
        ends: `x1="${p.x + ux * p.r}" y1="${p.y + uy * p.r}" x2="${q.x - ux * q.r}" y2="${q.y - uy * q.r}" pathLength="1"`,
        middle: `${(p.x + q.x) / 2} ${(p.y + q.y) / 2}`,
      };
    });

    $('line-glow').innerHTML = `
      <defs>
        <filter id="line-blur" filterUnits="userSpaceOnUse" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="2" result="near"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="mid"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="far"/>
          <feMerge><feMergeNode in="far"/><feMergeNode in="mid"/><feMergeNode in="near"/></feMerge>
        </filter>
        <filter id="node-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.8" result="near"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="7.5" result="mid"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="15" result="far"/>
          <feMerge><feMergeNode in="far"/><feMergeNode in="mid"/><feMergeNode in="near"/></feMerge>
        </filter>
      </defs>
      <g filter="url(#line-blur)">
        ${lines.map((l) => `<line class="line-aura" ${l.ends}/><line class="line-bloom" ${l.ends}/>`).join('')}
      </g>`;

    $('lines').innerHTML = lines.map((l, i) => `
      <g class="star-line" data-a="${l.a}" data-b="${l.b}" style="--i:${i}">
        <line class="star-line__core" ${l.ends}/>
        <path transform="translate(${l.middle})" d="${window.Celestial.starPath(6)}"/>
      </g>`).join('');
  }

  const allLines = () => [...document.querySelectorAll('.star-line')];
  const linesOf = (i) => allLines().filter((line) => +line.dataset.a === i || +line.dataset.b === i);
  const dimLines = () => allLines().forEach((line) => line.classList.remove('is-near'));

  function highlight(i, on) {
    linesOf(i).forEach((line) => line.classList.toggle('is-near', on || active === i));
  }

  function brightenLines(i) {
    dimLines();
    linesOf(i).forEach((line) => line.classList.add('is-near'));
  }

  /* ---- Cloud Sanctuary panel ---- */
  let veilTimer = 0;
  function sweepClouds(direction) {
    if (calm.matches) return;
    clearTimeout(veilTimer);
    if (root.matches('.is-ascending, .is-descending')) {
      root.classList.remove('is-ascending', 'is-descending');
      void root.offsetWidth; // turned round mid-flight: restart the cloud veil cleanly
    }
    root.classList.add(direction === 'up' ? 'is-ascending' : 'is-descending');
    veilTimer = setTimeout(() => root.classList.remove('is-ascending', 'is-descending'), 1200);
  }

  /* Ends the faint first look: the page goes straight back out of sight, without its flight being seen */
  function endWarming() {
    root.classList.add('is-parked');
    root.classList.remove('is-warming');
    void panel.offsetWidth;
    root.classList.remove('is-parked');
  }

  function open(i) {
    const ascending = active < 0;
    active = i;
    panel.dataset.sky = sections[i].id; // every page has its own sky (css/game.css)
    nodes.forEach((node, n) => {
      node.classList.toggle('is-active', n === i);
      node.setAttribute('aria-expanded', String(n === i));
    });
    tellOf(-1);

    // Phones fly first and unpack on arrival: building a page mid-flight is what made the way up stutter
    const unpack = () => { if (active === i) window.Panel.render(sections[i], panelParts, { leave: close }); };
    const later = touch.matches && !calm.matches;
    if (later) window.Panel.clear(sections[i], panelParts);
    else unpack();
    window.Chimes.open(i);

    if (!ascending) return;
    window.Effects.ripple(nodes[i]);
    brightenLines(i);
    // The section is drawn while the ripple plays, so nothing is left to draw once the flight begins
    if (!calm.matches) root.classList.add('is-warming');
    setTimeout(() => {
      if (later) endWarming();
      else root.classList.remove('is-warming');
      if (active !== i) return;
      window.Chimes.glide(true);
      sweepClouds('up');
      panel.inert = false;
      root.classList.add('panel-open');
      setTimeout(() => { if (active >= 0) $('scene').inert = true; }, calm.matches ? 0 : 1300); // after the flight: it re-checks the whole scene
      $('panel-close').focus({ preventScroll: true });
      window.World.discover(sections[i], panel);
      if (later) setTimeout(unpack, 980);
    }, calm.matches ? 0 : 110);
  }

  function close() {
    if (active < 0) return;
    const node = nodes[active];
    const section = sections[active];
    moveOn(active);
    active = -1;
    node.classList.remove('is-active');
    node.setAttribute('aria-expanded', 'false');
    dimLines();
    sweepClouds('down');
    $('scene').inert = false;
    root.classList.remove('panel-open');
    setTimeout(() => {
      panel.inert = active < 0;
      if (active < 0 && touch.matches) window.Panel.clear(section, panelParts);
    }, calm.matches ? 0 : 1250); // once the flight is over, so it stays smooth
    node.focus({ preventScroll: true });
    window.Chimes.close();
    window.Chimes.glide(false);
    window.World.awaken(node, section, nodes.length);
  }

  $('panel-close').addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close(); });

  /*
   * ---- Touch screens cannot hover, so one star at a time is lit up for the visitor ----
   * It starts with the first one. Coming back from a section moves the light on to the next star still unvisited.
   */
  const visited = new Set();
  let lit = 0;
  let settled = 0; // when the flight back down is over
  const tellOf = (i) => nodes.forEach((node, n) => {
    node.classList.toggle('is-told', n === i);
    node.classList.toggle('is-named', n === i);
  });
  function moveOn(from) {
    visited.add(from);
    if (visited.size < nodes.length) do from++; while (visited.has(from % nodes.length));
    else from++; // all six are lit: simply carry on round
    lit = from % nodes.length;
    settled = performance.now() + 1100;
  }
  function guideTouch() {
    const point = () => {
      if (!touch.matches || active >= 0 || performance.now() < settled) return;
      tellOf(lit);
      window.World.present(lit);
    };
    point();
    setInterval(point, 300);
  }

  /* ---- Sound toggle ---- */
  const sound = $('sound');
  function showSound() {
    sound.setAttribute('aria-pressed', String(window.Chimes.enabled));
    sound.title = window.Chimes.enabled ? 'Sound on' : 'Sound off';
  }
  sound.addEventListener('click', () => {
    window.Chimes.setEnabled(!window.Chimes.enabled);
    showSound();
  });
  showSound();

  /* ---- Start ---- */
  // About me: the page makes room for however much is written
  const about = $('about');
  about.textContent = window.ABOUT;
  let fontsIn = !narrow.matches; // phones keep the size js/prelude.js worked out until the real font is here to measure
  const measureAbout = () => fontsIn && root.style.setProperty('--about', `${about.offsetHeight + parseFloat(getComputedStyle(about).marginTop)}px`);
  measureAbout();
  new ResizeObserver(measureAbout).observe(about);
  const fontsReady = () => { fontsIn = true; measureAbout(); };
  const loadFonts = () => document.fonts.load('600 14px Merriweather', 'a').then((got) => { if (got.length) fontsReady(); }).catch(() => {});
  if ($('fonts').media === 'all') loadFonts();
  else $('fonts').addEventListener('load', loadFonts);
  setTimeout(fontsReady, 6000); // no font after all: measure what is really there
  window.Celestial.draw($('disc'));
  window.Celestial.drawSkyDust($('sky-dust'));
  window.Celestial.drawFigure($('figure'), sections.map((s) => s.star), STAR_LINES);
  window.Celestial.drawCloudVeil($('cloud-veil'));
  window.Sky.homeSky($('sky-clouds'));
  window.Sky.menuSky($('panel-clouds'));
  window.World.guide($('scene').querySelector('.scene__inner'), nodes, sections);
  window.Effects.sparkles($('sparkles'));
  let lastMapW = 0;
  let lastMapH = 0;
  function syncLines() {
    const w = map.offsetWidth;
    const h = map.offsetHeight;
    if (!w || (w === lastMapW && h === lastMapH)) return;
    lastMapW = w;
    lastMapH = h;
    drawLines();
  }
  syncLines();
  new ResizeObserver(syncLines).observe(map);
  narrow.addEventListener('change', () => { lastMapW = 0; syncLines(); });

  function enter() {
    if (!calm.matches) window.Chimes.intro(window.Celestial.ARRIVAL);
    window.Celestial.enter($('disc'), () => {
      root.classList.remove('is-entering');
      root.classList.add('is-ready');
      map.inert = false;
      guideTouch();
      window.World.arrive();
    });
  }

  /* Browsers keep a page silent until the visitor interacts, so the moon sleeps until a click, tap or key */
  function waitForVisitor() {
    const hint = $('hint');
    const wake = window.Prelude.start($('prelude'), enter);
    const begin = (e) => {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      ['click', 'pointerup', 'touchend', 'keydown'].forEach((type) => removeEventListener(type, begin));
      window.Chimes.wake();
      hint.textContent = 'Choose a star to explore';
      endWarming();
      wake();
    };
    // iPhones send no click for a tap on the background, so listen for the finger itself as well
    ['click', 'pointerup', 'touchend', 'keydown'].forEach((type) => addEventListener(type, begin));
    if (window.Prelude.tapped()) begin({ type: 'early' });
  }

  map.inert = true; // nothing to choose until the stars have arrived
  if (calm.matches) enter();
  else waitForVisitor();
  setTimeout(() => {
    window.Chimes.prepare();
    // A first look at a section, too faint to see, so the first real flight has nothing left to prepare
    window.Bake.start().then(() => window.Panel.prepare(sections)).then(async () => {
      if (!document.querySelector('.prelude.is-waiting')) return;
      for (const section of sections) {
        if (active >= 0 || !document.querySelector('.prelude.is-waiting')) break;
        window.Panel.render(section, panelParts, { leave: close });
        root.classList.add('is-warming');
        await new Promise((done) => setTimeout(done, 260));
      }
      endWarming();
    });
  }, 120);
  }
  // Let the opening reach the screen first (the timer covers a page opened in a background tab)
  requestAnimationFrame(() => setTimeout(build));
  setTimeout(build, 300);
})();
