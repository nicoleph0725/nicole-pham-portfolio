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
    let timer = 0;
    let [w, h] = [innerWidth, innerHeight];
    addEventListener('resize', () => {
      // A phone's address bar sliding away is not worth redrawing everything for
      if (phone && innerWidth === w && Math.abs(innerHeight - h) < 160) return;
      [w, h] = [innerWidth, innerHeight];
      clearTimeout(timer);
      timer = setTimeout(async () => {
        for (const item of baked) if (item.canvas.isConnected) await paint(item).catch(() => {});
      }, 350);
    });
  }

  return { start, bake, still };
})();
