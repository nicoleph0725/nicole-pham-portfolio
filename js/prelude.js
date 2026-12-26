/* The opening: a thin moon asleep behind the clouds, and Zibai peeking over one. A click wakes the moon. */
window.Prelude = (() => {
  const { cloud, silk, moonDisc, moonWheel, layer, LANTERN } = window.Sky;
  const touch = matchMedia('(hover: none), (pointer: coarse)');

  /* Clouds sit around the moon. x and y are measured from its centre in parasol widths, w is the width,
     depth is how far a cloud follows the cursor, and side is where it parts to. */
  const CLOUDS = [
    { x: -0.25, y: 0.13, w: 0.36, depth: 16, side: -1, ink: 'jade' },
    { x: 0.27, y: -0.1, w: 0.3, depth: 10, side: 1, ink: 'deep', flip: -1 },
    { x: 0.2, y: 0.21, w: 0.34, depth: 26, side: 1, ink: 'mist', flip: -1 },
    { x: -0.17, y: -0.23, w: 0.26, depth: 7, side: -1, ink: 'deep' },
  ];
  const picture = (ink, flip = 1) => `<svg viewBox="-350 -125 700 250">${cloud(0, 0, 1, ink, 'drift', flip)}</svg>`;

  function compose() {
    const bank = [[60, 850, 0.72, 'deep', 'swell'], [1540, 850, 0.8, 'deep', 'swell', -1], [560, 912, 0.6, 'deep', 'swell', -1], [1080, 905, 0.6, 'jade', 'swell']];
    const lanterns = [[-0.42, -0.3, 40, 0], [0.33, -0.34, 30, -2], [-0.36, 0.34, 26, -3.5]];
    return `
      ${layer('heaven prelude__silk', `
        ${silk([[-60, 190], [180, 120], [420, 200], [560, 90], [780, 40], [1000, -40]], 42, { twist: 2.8, opacity: 0.5 })}
        ${silk([[520, 760], [760, 690], [900, 560], [1100, 640], [1330, 560], [1660, 640]], 46, { twist: 3, phase: 0.7, opacity: 0.5 })}`)}
      ${Array.from({ length: 16 }, (_, i) => `<span class="sky__twinkle" style="left:${(i * 61.8 + 4) % 100}%;top:${(i * 37 + 5) % 78}%;--s:${8 + (i * 5) % 9}px;--t:${3 + (i % 5) * 0.7}s;--delay:${-i * 0.6}s"></span>`).join('')}
      <div class="prelude__moon"><div class="prelude__glow"></div>
        <svg class="prelude__wheel" viewBox="-650 -650 1300 1300">${moonWheel()}</svg>
        <div class="prelude__face"><svg viewBox="-303 -303 606 606">${moonDisc()}</svg><i class="prelude__shade"></i></div></div>
      ${lanterns.map(([x, y, w, d]) => `<span class="heaven-lantern prelude__lantern" style="--x:${x};--y:${y};width:${w}px;animation-delay:${d}s">${LANTERN}</span>`).join('')}
      ${CLOUDS.map((c) => `<div class="prelude__cloud" style="--x:${c.x};--y:${c.y};--w:${c.w};--side:${c.side}">${picture(c.ink, c.flip)}</div>`).join('')}
      <div class="prelude__peek"><p class="bubble">Oh, a visitor! ${touch.matches ? 'Tap' : 'Click'} on the moon to explore Nicole's portfolio.</p>
        <img src="assets/zibai-peek.webp" alt="" width="340" height="340">${picture('jade', -1)}</div>
      ${layer('heaven prelude__bank', bank.map((c) => cloud(...c)).join(''))}`;
  }
  // Worked out while the page is still arriving, so showing it takes no time
  const drawing = compose();
  const paints = window.Sky.defs();
  function draw(el) {
    el.innerHTML = drawing;
    el.classList.add('is-waiting');
  }

  function start(el, wakeUp) {
    if (!el.classList.contains('is-waiting')) draw(el);

    /* Everything leans a little towards the cursor, the nearest clouds most */
    const moon = el.querySelector('.prelude__moon');
    // [element, how far it leans sideways, how far up and down, and its own centring in %]
    const layers = [[moon, 5, 4, 0, 0], [el.querySelector('.prelude__bank'), 14, 0, 0, 0], [el.querySelector('.prelude__peek'), 20, 8, -50, 0],
      ...[...el.querySelectorAll('.prelude__cloud')].map((node, i) => [node, CLOUDS[i].depth, CLOUDS[i].depth * 0.6, -50, -50])];
    const aim = [0, 0];
    const now = [0, 0];
    let frame = 0;
    const lean = () => {
      frame = 0;
      now.forEach((n, i) => { now[i] = n + (aim[i] - n) * 0.09; });
      const [x, y] = now;
      layers.forEach(([node, reach, rise, left, top]) => { node.style.translate = `calc(${left}% - ${(x * reach).toFixed(2)}px) calc(${top}% - ${(y * rise).toFixed(2)}px)`; });
      if (Math.hypot(aim[0] - now[0], aim[1] - now[1]) > 0.004) frame = requestAnimationFrame(lean);
    };
    const look = (e) => {
      if (e.pointerType !== 'mouse') return;
      aim[0] = (e.clientX / innerWidth) * 2 - 1;
      aim[1] = (e.clientY / innerHeight) * 2 - 1;
      const box = moon.getBoundingClientRect();
      const near = Math.hypot(e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2) < box.width * 0.25;
      moon.classList.toggle('is-near', near);
      document.documentElement.classList.toggle('is-over-moon', near);
      frame ||= requestAnimationFrame(lean);
    };
    addEventListener('pointermove', look, { passive: true });

    /* The crescent fills, the clouds part, and the moon settles where the parasol will open */
    return function wake() {
      removeEventListener('pointermove', look);
      document.documentElement.classList.remove('is-over-moon');
      el.classList.replace('is-waiting', 'is-waking');
      setTimeout(() => el.classList.add('is-parting'), 620);
      setTimeout(() => { el.classList.add('is-settling'); wakeUp(); }, 1080);
      setTimeout(() => el.remove(), 3300);
    };
  }

  /*
   * The opening is on screen from the very first moment: index.html calls show() while the page is still being read,
   * and the rest (js/main.js) is built behind it. A tap that comes before then is remembered.
   */
  let early = false;
  /* The sky follows the visitor's clock */
  function skyByClock() {
    const hour = new Date().getHours();
    document.documentElement.dataset.hour = hour >= 5 && hour < 8 ? 'dawn' : hour >= 8 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night';
  }
  skyByClock();
  setInterval(skyByClock, 60000);
  const TAPS = ['click', 'pointerup', 'touchend'];
  const remember = () => { early = true; };
  function show() {
    const about = document.getElementById('about');
    about.textContent = window.ABOUT;
    // On phones the parasol's size depends on how tall About me is. Its font has not arrived yet, so its height with
    // that font is worked out instead of measured, or the moon would start small and then jump.
    const phone = matchMedia('(max-width: 860px) and (max-aspect-ratio: 1/1), (max-aspect-ratio: 4/5)').matches;
    const look = getComputedStyle(about);
    const text = phone ? parseFloat(look.lineHeight) * (innerWidth < 345 ? 5 : 3) : about.offsetHeight;
    document.documentElement.style.setProperty('--about', `${text + parseFloat(look.marginTop)}px`);
    // The cloud and silk colours are shared by every drawing, so they live in one place that is never replaced
    document.body.insertAdjacentHTML('afterbegin', `<svg class="paints" width="0" height="0" aria-hidden="true">${paints}</svg>`);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.getElementById('hint').textContent = `${touch.matches ? 'Tap' : 'Click'} anywhere to begin`;
    draw(document.getElementById('prelude'));
    TAPS.forEach((type) => addEventListener(type, remember));
  }

  return { show, start, tapped() { TAPS.forEach((type) => removeEventListener(type, remember)); return early; } };
})();
