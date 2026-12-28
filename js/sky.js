/*
 * Zibai's painted sky: the ornamented moon, curling clouds with gold outlines, drifting silk,
 * lanterns and swallows. Everything is drawn from a few brush-like shapes.
 */
window.Sky = (() => {
  const TAU = Math.PI * 2;
  const round = (n) => Math.round(n * 10) / 10;
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  function seeded(seed) {
    let s = (seed * 48271 + 11) % 2147483647;
    for (let i = 0; i < 5; i++) s = (s * 16807) % 2147483647;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  const join = (points) => points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L');

  /* [gold outline, outer band, inner band, curl, depth the colour fades to] */
  const INKS = {
    mist: ['#D9C783', '#A9CDA6', '#C6DDB2', '#E6EFC8', '#5F9A82'],
    jade: ['#D6AC45', '#3F8A72', '#69AE90', '#A9D8B4', '#1C5A4B'],
    gold: ['#C98F2C', '#D9B954', '#EBD582', '#FBF0B4', '#7E8F4E'],
    deep: ['#D8AA3C', '#15493F', '#226554', '#4F9A7E', '#0C2F2A'],
    coral: ['#CF9A45', '#E3A888', '#F2CDB0', '#FBE9D2', '#A98A66'],
  };

  /* A brush stroke that winds inwards and thins to a point: the heart of every auspicious cloud */
  function curl(r, dir, from = 0.86, turns = 1.3) {
    const outer = [];
    const inner = [];
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const a = Math.PI * from + t * turns * TAU;
      const reach = r * (0.8 - 0.62 * t ** 0.86);
      const half = r * 0.095 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)) ** 0.8;
      outer.push([Math.cos(a) * (reach + half) * dir, Math.sin(a) * (reach + half)]);
      inner.unshift([Math.cos(a) * (reach - half) * dir, Math.sin(a) * (reach - half)]);
    }
    return `M${join(outer)}L${join(inner)}Z`;
  }

  /*
   * Cloud shapes: the billows merge into one silhouette, so the gold outline runs unbroken around all of them.
   * puffs [x, y, radius], tail (an optional trailing wisp), curls [x, y, radius, direction]
   */
  const SHAPES = {
    drift: {
      puffs: [[-128, 34, 40], [-84, 2, 52], [-16, -34, 74], [58, -8, 56], [112, 26, 42], [150, 48, 26], [-10, 44, 62], [60, 44, 50]],
      tail: 'M-330 96C-262 84-220 40-150 46-60 54 60 60 160 50 224 44 262 78 340 70 280 108 200 104 120 98 20 116-110 112-190 98-240 90-280 104-330 96Z',
      curls: [[-16, -28, 64, 1], [62, 6, 44, -1], [-90, 14, 40, 1]],
    },
    plume: {
      puffs: [[-86, 40, 46], [-46, -16, 62], [36, -58, 82], [104, -6, 54], [70, 44, 56], [-10, 40, 60]],
      tail: 'M-112 76C-60 104 10 104 60 96 150 84 190 116 250 178 200 168 170 142 110 142 20 146-70 130-112 76Z',
      curls: [[34, -50, 70, -1], [-50, -4, 46, 1], [100, 8, 38, -1]],
    },
    swell: {
      puffs: [[-300, 96, 70], [-218, 40, 84], [-112, -6, 98], [18, -48, 124], [146, 2, 96], [244, 54, 78], [320, 104, 62], [0, 150, 190], [-190, 170, 130], [200, 170, 130]],
      curls: [[18, -42, 108, 1], [-118, 6, 76, 1], [150, 14, 76, -1], [-226, 56, 60, 1], [250, 70, 56, -1]],
    },
  };
  function cloud(x, y, scale, ink, shape = 'drift', flip = 1) {
    const [edge, , , c] = INKS[ink];
    const { puffs, tail, curls } = SHAPES[shape];
    const w = 3.4 / scale;
    const silhouette = (inset) => puffs.map(([px, py, r]) => `<circle cx="${px}" cy="${py + inset * 0.7}" r="${round(r - inset)}"/>`).join('')
      + (tail && !inset ? `<path d="${tail}"/>` : '');
    return `<g transform="translate(${x} ${y}) scale(${flip * scale} ${scale})">
      <g fill="${edge}" stroke="${edge}" stroke-width="${round(w * 2)}" stroke-linejoin="round">${silhouette(0)}</g>
      <g fill="url(#ink-${ink})">${silhouette(0)}</g>
      <g fill="url(#lit-${ink})">${silhouette(13)}</g>
      ${curls.map(([px, py, r, dir]) => `<g transform="translate(${px} ${py})"><path d="${curl(r, dir, 0.78, 1.18)}" fill="${c}" stroke="${edge}" stroke-width="${round(w * 0.5)}"/></g>`).join('')}</g>`;
  }

  /* Points along a Catmull-Rom curve, each with the direction square to it */
  function spline(p, steps) {
    const at = (t) => {
      const f = Math.min(p.length - 1.0001, t * (p.length - 1));
      const i = Math.floor(f);
      const u = f - i;
      const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
      return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3));
    };
    return Array.from({ length: steps + 1 }, (_, i) => {
      const [x, y] = at(i / steps);
      const [q, r] = [at(Math.max(0, i / steps - 0.004)), at(Math.min(1, i / steps + 0.004))];
      const length = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      return [x, y, -(r[1] - q[1]) / length, (r[0] - q[0]) / length];
    });
  }

  /* Sheer silk: two edges that cross and part as it twists, with fine threads running along it */
  function silk(points, width, { opacity = 0.7, twist = 2.4, phase = 0, tone = 'jade' } = {}) {
    const n = 110;
    const line = spline(points, n);
    const edge = (s) => line.map(([x, y, nx, ny], i) => {
      const t = i / n;
      const half = (width / 2) * (0.34 + 0.66 * Math.abs(Math.cos(phase + t * twist * Math.PI))) * Math.min(1, t * 9 + 0.1, (1 - t) * 9 + 0.1) * s;
      return [x + nx * half, y + ny * half];
    });
    return `<g opacity="${opacity}"><path d="M${join(edge(1))}L${join(edge(-1).reverse())}Z" fill="url(#silk-${tone})"/>
      <g fill="none" stroke="#F4F6D8" stroke-linecap="round">${[1, 0.62, 0.3, -0.05, -0.42, -1].map((s) =>
        `<path d="M${join(edge(s))}" stroke-width="${Math.abs(s) === 1 ? 1.8 : 0.8}" opacity="${Math.abs(s) === 1 ? 0.95 : 0.5}"/>`).join('')}</g></g>`;
  }

  const swallow = (x, y, s, turn = 0) =>
    `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" d="M0-3C5-13 15-17 27-15 18-10 12-4 8 3L13 15 3 7-5 17-3 4C-9-2-17-5-26-4-18-11-8-10 0-3Z"/>`;

  const defs = () => `<defs>
    <linearGradient id="card-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F3A2F" stop-opacity=".2"/><stop offset=".22" stop-color="#0F3A2F" stop-opacity=".94"/><stop offset="1" stop-color="#0D3329"/></linearGradient>
    ${Object.entries(INKS).map(([name, [, a, b, , deep]]) => `<linearGradient id="ink-${name}" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="170"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${deep}"/></linearGradient><linearGradient id="lit-${name}" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="130"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${deep}"/></linearGradient>`).join('')}
    <linearGradient id="silk-jade"><stop offset="0" stop-color="#7FC4AC"/><stop offset=".45" stop-color="#D3EBC6"/><stop offset="1" stop-color="#5FAE94"/></linearGradient>
    <linearGradient id="silk-gold"><stop offset="0" stop-color="#F2DC83"/><stop offset=".5" stop-color="#FFF7CF"/><stop offset="1" stop-color="#D8B44C"/></linearGradient></defs>`;

  /* The great moon in its gilded wheel, drawn around 0,0 with the moon at radius 300 */
  function moonDisc() {
    return `<defs><radialGradient id="sky-moon" cx=".56" cy=".5" r=".6"><stop offset="0" stop-color="#FFFDE6"/><stop offset=".55" stop-color="#FAF0A8"/><stop offset="1" stop-color="#EBD774"/></radialGradient>
      <clipPath id="sky-moon-clip"><circle r="294"/></clipPath></defs>
      <circle r="300" fill="url(#sky-moon)"/>
      <g clip-path="url(#sky-moon-clip)">
        <path d="M-270-150C-190-300 60-330 210-230 90-280-90-262-190-160-268-78-280 60-214 170-300 80-318-60-270-150Z" fill="#A9D9B8" opacity=".8"/>
        <path d="M-236-90C-190-230-20-280 110-242-20-250-150-190-196-70-232 30-200 130-140 200-236 130-268 10-236-90Z" fill="#FFFEEE" opacity=".85"/>
        <path d="M280 90C240 230 60 310-120 262 30 280 170 226 226 110 256 40 256-60 214-140 300-60 312 20 280 90Z" fill="#9AD0B0" opacity=".78"/>
        <path d="M240 92C196 234 44 272-64 240 64 246 170 192 240 92Z" fill="#FFFDE8" opacity=".8"/>
        <g fill="#E3C654" opacity=".42"><path transform="translate(96 74)" d="${curl(96, -1, 0.7, 1.15)}"/><path transform="translate(-66 -62)" d="${curl(84, 1, 0.9, 1.1)}"/><path transform="translate(-52 130)" d="${curl(48, 1)}"/><path transform="translate(140 -96)" d="${curl(42, -1)}"/></g>
        <g fill="#B98236" opacity=".62">${swallow(-206, -84, 0.72, 30)}${swallow(-222, -22, 0.6, 24)}${swallow(-196, 42, 0.84, 38)}${swallow(212, -44, 0.66, -30)}${swallow(224, 14, 0.52, -36)}</g>
      </g>
      <circle r="300" fill="none" stroke="#F6E08C" stroke-width="9"/><circle r="306" fill="none" stroke="#B98228" stroke-width="2.4"/>`;
  }

  function moonWheel(rays = true) {
    const petal = 'M-40-318C-38-346-18-352 0-374 18-352 38-346 40-318 26-324-26-324-40-318Z';
    const pearl = (cy, r) => `<g transform="translate(0 ${cy})"><circle r="${r}" fill="#BE8F34"/><circle r="${r}" fill="none" stroke="#F0D27C" stroke-width="2.4"/>
      <path d="M0${-r * 0.78}A${r * 0.78} ${r * 0.78} 0 1 0 ${r * 0.78} 0 ${r * 0.62} ${r * 0.62} 0 0 1 0 ${-r * 0.78}Z" fill="#FFF3B8"/><circle cx="${r * 0.3}" cy="${-r * 0.3}" r="${r * 0.26}" fill="#CFE8C6"/></g>`;
    return `<defs><linearGradient id="sky-ray" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFEFA8" stop-opacity=".62"/><stop offset="1" stop-color="#FFE38C" stop-opacity=".12"/></linearGradient></defs>
      ${rays ? `<g fill="url(#sky-ray)">${times(16, (i) => `<path transform="rotate(${i * 22.5 + 11})" d="M${i % 2 ? '-7-380L-13-640H13L7-380Z' : '-20-380L-38-590H38L20-380Z'}"/>`)}</g>` : ''}
      <g fill="none" stroke="#E9C661"><circle r="500" stroke-width="30" opacity=".26"/><circle r="470" stroke-width="2.6" opacity=".85"/><circle r="530" stroke-width="2.6" opacity=".8"/><circle r="640" stroke-width="3.4" opacity=".7"/><circle r="500" stroke-width="3" stroke-dasharray="1 15" stroke-linecap="round" opacity=".9"/></g>
      ${times(12, (i) => `<g transform="rotate(${i * 30})">
        <path d="${petal}" fill="${i % 2 ? '#4E9A80' : '#D98F74'}" stroke="#E7C565" stroke-width="3"/>
        <g transform="rotate(15)"><g fill="#D8AE48" stroke="#8D6420" stroke-width="1"><path transform="translate(-34 -356)" d="${curl(38, 1, 0.55, 1.2)}"/><path transform="translate(34 -356)" d="${curl(38, -1, 0.55, 1.2)}"/></g>${pearl(-352, 19)}</g>
        ${pearl(i % 2 ? -388 : -404, i % 2 ? 23 : 32)}</g>`)}`;
  }

  const LANTERN = `<svg viewBox="0 0 60 78" aria-hidden="true"><defs><radialGradient id="lamp" cy=".55"><stop offset="0" stop-color="#FFF6C4"/><stop offset=".5" stop-color="#FFC765"/><stop offset="1" stop-color="#DB7C3B"/></radialGradient><radialGradient id="lamp-glow"><stop offset="0" stop-color="#FFD982" stop-opacity=".7"/><stop offset="1" stop-color="#FFD982" stop-opacity="0"/></radialGradient></defs>
    <circle cx="30" cy="36" r="30" fill="url(#lamp-glow)"/><path d="M19 17H41L46 23H14ZM26 12H34L36 17H24Z" fill="#8E5323"/>
    <path d="M14 23H46C54 32 50 46 41 53H19C10 46 6 32 14 23Z" fill="url(#lamp)" stroke="#A9612A" stroke-width="1.500"/><path d="M23 23C17 33 19 45 24 53M37 23C43 33 41 45 36 53M30 23V53" fill="none" stroke="#C5733A" opacity=".75"/>
    <path d="M18 53H42L39 57H21Z" fill="#8E5323"/><path d="M30 57V70M25 57V65M35 57V65" stroke="#E2B04E" stroke-width="1.600" stroke-linecap="round"/></svg>`;

  const layer = (cls, body, anchor = 'xMidYMax') => `<svg class="${cls}" viewBox="0 0 1600 900" preserveAspectRatio="${anchor} slice" aria-hidden="true">${body}</svg>`;

  const clouds = (list) => list.map((c) => cloud(...c)).join('');

  function menuSky(stage) {
    const random = seeded(8);
    const flecks = times(90, () => `<circle cx="${round(random() * 1600)}" cy="${round(random() * 760)}" r="${round(0.7 + random() ** 2 * 2.2)}" opacity="${round(0.3 + random() * 0.6)}"/>`);
    stage.innerHTML = `
      ${layer('heaven', `<g fill="#F7E4A0">${flecks}</g>
        ${clouds([[1470, 360, 0.62, 'mist', 'drift', -1], [90, 470, 0.7, 'mist', 'drift']])}`)}
      <div class="heaven-moon"><svg class="heaven-moon__wheel" viewBox="-650 -650 1300 1300">${moonWheel(false)}</svg><svg viewBox="-650 -650 1300 1300">${moonDisc()}</svg></div>
      ${layer('heaven heaven--silk', `
        ${silk([[-60, 330], [120, 250], [330, 330], [300, 450], [170, 430], [230, 300], [480, 210], [760, 150]], 46, { twist: 3.2, opacity: 0.62 })}
        ${silk([[1660, 90], [1500, 210], [1270, 250], [1200, 380], [1330, 440], [1480, 360], [1660, 400]], 52, { twist: 2.8, phase: 0.8, opacity: 0.66 })}`)}
      ${layer('heaven heaven--near', `
        ${clouds([[300, 700, 0.8, 'gold', 'plume'], [1310, 690, 0.86, 'coral', 'plume', -1], 
          [20, 700, 0.86, 'jade', 'swell'], [1590, 690, 0.92, 'jade', 'swell', -1], [430, 880, 0.6, 'jade', 'drift', -1], [1170, 884, 0.6, 'jade', 'drift'],
          [170, 868, 0.74, 'deep', 'swell', -1], [1440, 872, 0.78, 'deep', 'swell']])}`)}
      ${[[13, 24, 46, 0], [84, 17, 58, -3], [91, 46, 34, -1.5], [6, 47, 30, -4]].map(([x, y, w, d]) => `<span class="heaven-lantern" style="left:${x}%;top:${y}%;width:${w}px;animation-delay:${d}s">${LANTERN}</span>`).join('')}
      ${times(8, () => `<span class="panel__glint" style="left:${round(random() * 100)}%;top:${round(5 + random() * 60)}%;--s:${round(9 + random() * 10)}px;--t:${round(3.4 + random() * 4)}s;--d:${round(-random() * 6)}s"></span>`)}`;
  }

  /* The landing page: the same clouds, kept low and dark so the words stay clear */
  function homeSky(el) {
    el.innerHTML = layer('heaven', `
      ${silk([[-60, 250], [110, 180], [260, 230], [330, 150], [470, 60], [640, -60]], 40, { twist: 2.6, opacity: 0.4 })}
      ${silk([[-60, 640], [90, 700], [260, 640], [420, 690], [560, 640], [700, 700]], 34, { twist: 3, phase: 1, opacity: 0.36 })}
      ${clouds([[720, 846, 0.5, 'jade', 'plume', -1], [800, 980, 0.62, 'deep', 'swell', -1], [1560, 880, 0.6, 'deep', 'swell']])}`, 'xMinYMax');
  }

  return { menuSky, homeSky, cloud, silk, moonDisc, moonWheel, layer, defs, spline, LANTERN };
})();
