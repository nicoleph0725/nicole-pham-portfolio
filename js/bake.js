/*
 * Smoothness: the painted layers are SVG, which a browser redraws from scratch whenever it has to show them anew.
 * While the opening waits, each still layer is drawn once into a canvas, so the graphics chip only has to move it.
 * If anything goes wrong the SVG simply stays.
 */
window.Bake = (() => {
  const root = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const STYLES = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity'];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const idle = () => new Promise((done) => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 250 }) : setTimeout(done, 30)));
  const moving = () => (root.classList.contains('is-entering') && !document.querySelector('.prelude.is-waiting')) || root.matches('.is-ascending, .is-descending');

  const phone = matchMedia('(hover: none), (pointer: coarse)').matches;
  const soft = { scale: phone ? 0.7 : 1 }; // big, hazy layers: a phone needs far less memory for these, and nobody can tell

  /* selector, then: pad (how far the drawing spills past its box), scale (sharpness), styled (coloured by the stylesheet) */
  const LAYERS = [
    ['.prelude__wheel, .prelude__face svg', { scale: 1.2 }],
    ['.prelude .heaven', soft],
    ['.prelude__cloud svg, .prelude__peek svg'],
    ['.disc__clouds svg', { pad: 0.14 }],
    ['.disc__base svg, .disc__filigree svg, .disc__orbit svg, .disc__moon svg', { pad: 0.06 }],
    ['.dust svg'],
    ['.figure__glow', { pad: 0.16, styled: true }],
    ['.node__glow-svg'],
    ['.node__frame', { scale: 1.5 }],
    ['.sky__nebula, .sky__dust-layer, .sky__clouds .heaven', soft],
    ['.guide__cloud svg'],
    ['.panel__clouds .heaven, .heaven-moon__wheel, .heaven-moon svg', soft],
    ['.cloud-veil__svg', { scale: 0.6 }],
  ];
  const baked = [];

  /* A copy of the drawing that needs nothing from the page around it */
  function portable(svg, styled) {
    const copy = svg.cloneNode(true);
    if (styled) {
      const from = svg.querySelectorAll('path, circle, line');
      copy.querySelectorAll('path, circle, line').forEach((el, i) => {
        const look = getComputedStyle(from[i]);
        STYLES.forEach((name) => el.setAttribute(name, look.getPropertyValue(name)));
      });
    }
    const needs = new Set([...copy.outerHTML.matchAll(/url\(["']?#([\w-]+)|href="#([\w-]+)"/g)].map((m) => m[1] || m[2]));
    const defs = document.createElementNS(NS, 'defs');
    needs.forEach((id) => {
      const source = !copy.querySelector(`#${id}`) && document.getElementById(id);
      if (source) defs.append(source.cloneNode(true));
    });
    if (defs.childNodes.length) copy.prepend(defs);
    ['class', 'style', 'aria-hidden'].forEach((name) => copy.removeAttribute(name));
    return copy;
  }

  async function paint(item) {
    const { copy, canvas, pad, scale, stand } = item;
    const look = getComputedStyle(stand());
    const grown = canvas.isConnected ? 1 + 2 * pad : 1;
    const w = parseFloat(look.width) / grown;
    const h = parseFloat(look.height) / grown;
    if (!w || !h) return false;
    const [bw, bh] = [w * (1 + 2 * pad), h * (1 + 2 * pad)];
    copy.setAttribute('width', bw);
    copy.setAttribute('height', bh);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
    try {
      const picture = new Image();
      picture.src = url;
      await picture.decode();
      const ratio = Math.min(devicePixelRatio || 1, 2) * scale;
      while (moving()) await wait(200);
      canvas.width = Math.round(bw * ratio);
      canvas.height = Math.round(bh * ratio);
      canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
      return true;
    } finally { URL.revokeObjectURL(url); }
  }

  async function bake(svg, { pad = 0, scale = 1, styled = false } = {}) {
    const copy = portable(svg, styled);
    const canvas = document.createElement('canvas');
    canvas.className = svg.getAttribute('class') || '';
    canvas.setAttribute('aria-hidden', 'true');
    if (pad) {
      const [x, y, w, h] = copy.getAttribute('viewBox').split(/[\s,]+/).map(Number);
      copy.setAttribute('viewBox', `${x - w * pad} ${y - h * pad} ${w * (1 + 2 * pad)} ${h * (1 + 2 * pad)}`);
      canvas.style.cssText = `position:absolute;inset:auto;left:${-pad * 100}%;top:${-pad * 100}%;width:${100 + pad * 200}%;height:${100 + pad * 200}%`;
    }
    const item = { copy, canvas, pad, scale, stand: () => (canvas.isConnected ? canvas : svg) };
    if (!svg.isConnected || !(await paint(item))) return;
    while (moving()) await wait(200);
    svg.replaceWith(canvas);
    baked.push(item);
  }

  /*
   * Phones: layers that lie still on top of each other become one picture, so the flight moves a few sheets instead of
   * twenty. Each group is the box they sit in, then the layers from back to front.
   */
  const STACKS = [
    ['.heaven-moon', 'canvas'], // on its own, because it moves to another part of the sky on every page
    ['.panel__clouds', '.heaven--silk, .heaven--near'],
    ['.sky__dust', 'canvas'],
  ];
  const DISC_STACKS = [
    ['.disc', '.disc__clouds canvas, .disc__base canvas, .disc__rings canvas'],
    ['.disc__stars', '.dust canvas'],
  ];
  let merged = [];

  function merge([within, selector]) {
    const box = document.querySelector(within);
    const layers = [...box.querySelectorAll(selector)];
    if (layers.length < 2 || layers.some((el) => !el.width)) return;
    const frame = box.getBoundingClientRect();
    const rects = layers.map((el) => el.getBoundingClientRect());
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const w = Math.max(...rects.map((r) => r.right)) - left;
    const h = Math.max(...rects.map((r) => r.bottom)) - top;
    const ratio = Math.max(...layers.map((el, i) => el.width / rects[i].width));
    const sheet = () => Object.assign(document.createElement('canvas'), { width: Math.round(w * ratio), height: Math.round(h * ratio) });
    const all = sheet();
    const pen = all.getContext('2d');
    layers.forEach((el, i) => {
      const r = rects[i];
      const place = [(r.left - left) * ratio, (r.top - top) * ratio, r.width * ratio, r.height * ratio];
      let picture = el;
      let opacity = 1;
      for (let up = el; up !== box; up = up.parentElement) {
        const look = getComputedStyle(up);
        opacity *= look.opacity;
        // The only mask in these stacks: a fade towards the top and bottom (css/game.css)
        const fade = (look.maskImage || look.webkitMaskImage || 'none').match(/transparent|rgba\(0, 0, 0, 0\)/) && up.getBoundingClientRect();
        if (!fade) continue;
        const cut = sheet();
        const c = cut.getContext('2d');
        c.drawImage(el, ...place);
        const slope = c.createLinearGradient(0, (fade.top - top) * ratio, 0, (fade.bottom - top) * ratio);
        [[0.16, 'transparent'], [0.36, '#000'], [0.82, '#000'], [0.99, 'transparent']].forEach((stop) => slope.addColorStop(...stop));
        c.globalCompositeOperation = 'destination-in';
        c.fillStyle = slope;
        c.fillRect(0, 0, cut.width, cut.height);
        picture = cut;
      }
      pen.globalAlpha = opacity;
      if (picture === el) pen.drawImage(el, ...place);
      else pen.drawImage(picture, 0, 0);
    });
    all.setAttribute('aria-hidden', 'true');
    all.style.cssText = `position:absolute;left:${((left - frame.left) / frame.width) * 100}%;top:${((top - frame.top) / frame.height) * 100}%;width:${(w / frame.width) * 100}%;height:${(h / frame.height) * 100}%`;
    // It takes the place of the front layer's own branch, so whatever lay above or below still does
    let branch = layers[0];
    while (branch.parentElement !== box) branch = branch.parentElement;
    branch.after(all);
    layers.forEach((el) => { el.style.display = 'none'; el.width = 0; }); // the memory goes back as well
    merged.push({ all, layers });
  }

  async function mergeAll() {
    STACKS.forEach(merge);
    while (!root.classList.contains('is-ready')) await wait(250);
    await wait(1500); // the parasol has finished opening
    while (moving() || root.classList.contains('is-warming')) await wait(200);
    DISC_STACKS.forEach(merge);
  }

  function unmerge() {
    merged.forEach(({ all, layers }) => { all.remove(); layers.forEach((el) => { el.style.display = ''; }); });
    merged = [];
  }

  /* One picture from a drawing that is not on the page yet: width in CSS pixels, pad is how far it may spill over its edges */
  async function still(markup, width, pad) {
    const holder = document.createElement('template');
    holder.innerHTML = markup;
    const copy = portable(holder.content.firstElementChild);
    const [x, y, w, h] = copy.getAttribute('viewBox').split(/[\s,]+/).map(Number);
    const grown = 1 + 2 * pad;
    const ratio = Math.min(devicePixelRatio || 1, 2.5);
    copy.setAttribute('viewBox', `${x - w * pad} ${y - h * pad} ${w * grown} ${h * grown}`);
    copy.setAttribute('width', width * grown);
    copy.setAttribute('height', (width * grown * h) / w);
    copy.setAttribute('xmlns', NS);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
    try {
      const picture = new Image();
      picture.src = url;
      await picture.decode();
      while (moving()) await wait(200);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * grown * ratio);
      canvas.height = Math.round((width * grown * ratio * h) / w);
      canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
      canvas.style.cssText = `width:${grown * 100}%;margin:${(-pad * h * 100) / w}% ${-pad * 100}%`;
      return canvas;
    } finally { URL.revokeObjectURL(url); }
  }

  /* The gold-leaf grain is made by a filter, so it becomes a small picture too */
  async function grain() {
    const source = getComputedStyle(root).getPropertyValue('--grain').trim().match(/^url\((["'])([\s\S]*)\1\)$/);
    if (!source) return;
    const picture = new Image();
    picture.src = source[2];
    await picture.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 180;
    canvas.getContext('2d').drawImage(picture, 0, 0, 180, 180);
    root.style.setProperty('--grain', `url("${canvas.toDataURL()}")`);
  }

  async function start() {
    await grain().catch(() => {});
    for (const [selector, options] of LAYERS) {
      for (const svg of document.querySelectorAll(selector)) {
        if (svg.tagName !== 'svg') continue;
        await idle();
        await bake(svg, options).catch(() => {});
      }
    }
    const merging = phone && matchMedia('(max-width: 860px) and (max-aspect-ratio: 1/1), (max-aspect-ratio: 4/5)').matches;
    let ready = merging ? mergeAll().catch(() => {}) : null;
    let timer = 0;
    let [w, h] = [innerWidth, innerHeight];
    addEventListener('resize', () => {
      // A phone's address bar sliding away is not worth redrawing everything for
      if (phone && innerWidth === w && Math.abs(innerHeight - h) < 160) return;
      [w, h] = [innerWidth, innerHeight];
      clearTimeout(timer);
      timer = setTimeout(async () => {
        await ready;
        unmerge();
        for (const item of baked) if (item.canvas.isConnected) await paint(item).catch(() => {});
        if (merging) ready = mergeAll().catch(() => {});
      }, 350);
    });
  }

  return { start, bake, still };
})();
