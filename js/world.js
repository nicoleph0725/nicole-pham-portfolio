/* The world around the menus: discoveries, lighting the constellation, the moonlit horse and little Zibai. */
window.World = (() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  function make(tag, className, ...children) {
    const node = document.createElement(tag);
    node.className = className;
    node.append(...children);
    return node;
  }

  /* ---- Progress lasts for one visit: every time the page opens, all six stars are waiting again ---- */
  const save = { seen: [], awake: [], casket: false };
  try { localStorage.removeItem('journey'); } catch {} // left behind by earlier versions

  /* ---- Notices slide in one at a time ---- */
  let queue = Promise.resolve();
  const notices = make('div', 'notices');
  notices.setAttribute('role', 'status');
  document.body.append(notices);
  function notice(title, text) {
    queue = queue.then(async () => {
      const mark = make('span', 'notice__mark');
      mark.setAttribute('aria-hidden', 'true');
      const node = make('div', 'notice', mark,
        make('div', 'notice__words', make('p', 'notice__title', title), make('p', 'notice__text', text)));
      notices.append(node);
      await wait(40);
      node.classList.add('is-in');
      root.classList.add('has-notice');
      await wait(2800);
      node.classList.remove('is-in');
      root.classList.remove('has-notice');
      await wait(450);
      node.remove();
    });
    return queue;
  }

  /* ---- First visit to a section: its name appears across the sky. Any click or key skips it. ---- */
  function discover(section, panel) {
    if (save.seen.includes(section.id)) return;
    save.seen.push(section.id);
    if (calm.matches) return;
    const wishing = section.kind === 'scrolls';
    const banner = make('div', 'area', make('p', 'area__name', section.label), make('span', 'area__line'), make('p', 'area__place', section.place));
    banner.setAttribute('aria-hidden', 'true');
    if (wishing) panel.append(make('div', 'meteor', make('i', '')));
    panel.append(banner);
    panel.classList.add('is-discovering');
    const end = () => {
      clearTimeout(timer);
      removeEventListener('pointerdown', end, true);
      removeEventListener('keydown', end, true);
      banner.remove();
      panel.querySelector('.meteor')?.remove();
      if (!panel.classList.contains('is-discovering')) return;
      panel.classList.remove('is-discovering');
    };
    const timer = setTimeout(end, 1150);
    setTimeout(() => {
      if (!banner.isConnected) return;
      addEventListener('pointerdown', end, true);
      addEventListener('keydown', end, true);
    }, 200);
  }

  /*
   * ---- A little moon for every star, lit as they are visited ----
   * Under About me on wide screens; three on each side of the name on phones.
   */
  const rows = [];
  function moons(total) {
    const row = () => Array.from({ length: total }, () => { const m = make('i', 'moon'); m.setAttribute('aria-hidden', 'true'); return m; });
    const wide = row();
    const count = make('span', 'moons__count');
    document.getElementById('moons').append(...wide, count);
    const sides = row();
    const half = Math.ceil(total / 2);
    const name = document.querySelector('.intro__name');
    [sides.slice(0, half), sides.slice(half)].forEach((some, i) => {
      const side = make('span', 'moons-side');
      side.append(...some);
      if (i) name.append(side); else name.prepend(side);
    });
    rows.push(wide, sides);
    showMoons(0, total);
  }
  function showMoons(lit, total) {
    rows.forEach((row) => row.forEach((m, i) => m.classList.toggle('is-lit', i < lit)));
    document.querySelector('.moons__count').textContent = lit === total ? 'Every star is lit' : `${lit} of ${total} stars lit`;
  }

  /* ---- Coming back down lights the star you visited ---- */
  async function awaken(node, section, total) {
    if (save.awake.includes(section.id)) return;
    save.awake.push(section.id);
    await wait(calm.matches ? 0 : 850);
    node.classList.add('is-awake');
    showMoons(save.awake.length, total);
    window.Chimes.unlock(save.awake.length);
    // One quiet note and one small notice each time, even for the last star
    if (save.awake.length < total) return notice(section.constellation, `${save.awake.length} of ${total} stars lit`);
    notice('Equa Alba', 'All six stars are lit');
    setTimeout(gallop, 3600); // once the notice has gone
    setTimeout(guideAwake, 2600);
  }

  /* A white horse made of moonlight fades in, gallops across the sky and dissolves */
  function gallop() {
    const inner = document.querySelector('.scene__inner');
    if (calm.matches || document.hidden || root.classList.contains('panel-open') || inner.querySelector('.run')) return;
    const run = make('div', 'run run--sky');
    run.setAttribute('aria-hidden', 'true');
    run.innerHTML = window.Art.runner();
    run.addEventListener('animationend', (e) => { if (e.target === run) run.remove(); });
    inner.append(run);
  }
  function roam() {
    setTimeout(gallop, 14000);
    setInterval(gallop, 48000);
  }

  /* ---- Little Zibai on her cloud: a short line about whichever star you point at, never a sound ---- */
  let guideAwake = () => {};
  let present = () => {};
  function guide(scene, nodes, sections) {
    moons(nodes.length);
    const words = window.GUIDE;
    const bubble = make('p', 'bubble');
    bubble.setAttribute('aria-hidden', 'true'); // each star carries its line as a description
    const spoken = make('p', 'sr-only');
    spoken.setAttribute('role', 'status');
    const chibi = make('img', '');
    chibi.src = 'assets/zibai.webp';
    chibi.alt = '';
    chibi.width = chibi.height = 340;
    const zibai = make('button', 'guide__zibai', chibi);
    zibai.type = 'button';
    zibai.setAttribute('aria-label', 'Talk to Zibai');
    const seat = make('div', 'guide__cloud');
    seat.innerHTML = `<svg viewBox="-350 -125 700 250" aria-hidden="true">${window.Sky.cloud(0, 0, 1, 'jade', 'drift')}</svg>`;
    const casket = make('button', 'casket');
    casket.type = 'button';
    casket.innerHTML = window.Art.casket();
    casket.setAttribute('aria-label', 'Open the moon casket');
    casket.hidden = true;
    const box = make('div', 'guide', seat, zibai, casket, bubble, spoken);

    let resting = 0;
    let busy = 0; // until when she should not be interrupted
    const hold = (ms) => { busy = performance.now() + ms; };
    function say(line, stay) {
      clearTimeout(resting);
      bubble.textContent = line;
      box.classList.add('is-talking');
      if (stay) resting = setTimeout(() => box.classList.remove('is-talking'), stay);
    }
    nodes.forEach((node, i) => {
      const line = sections[i].guide;
      node.setAttribute('aria-description', line);
      const point = () => say(line);
      const leave = () => say(line, 1400);
      node.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(); });
      node.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') leave(); });
      node.addEventListener('focus', () => { if (node.matches(':focus-visible')) point(); });
      node.addEventListener('blur', leave);
    });
    let turn = 0;
    zibai.addEventListener('click', () => {
      const line = !casket.hidden && !save.casket ? words.casket : words.idle[turn++ % words.idle.length];
      say(line, 6000);
      hold(5200);
      spoken.textContent = line;
    });
    casket.addEventListener('click', () => {
      casket.classList.add('is-open');
      save.casket = true;
      window.Chimes.gift();
      say(words.after, 9000);
      hold(6000);
      setTimeout(() => obtained(casket), calm.matches ? 0 : 550);
    });
    guideAwake = (greet) => {
      const all = save.awake.length >= sections.length;
      casket.hidden = !all;
      if (all && !save.casket) {
        say(words.casket, 12000);
        hold(12000);
      } else if (greet) {
        say(words.hello, 8000);
        hold(matchMedia('(hover: none), (pointer: coarse)').matches ? 1900 : 4200); // on phones the tour follows almost at once
      }
    };
    /* On touch screens she talks about the star that is lit up, unless she is busy or a message is showing */
    present = (i) => {
      if (performance.now() < busy || document.querySelector('.notice, dialog[open]')) return;
      const line = sections[i].guide;
      if (bubble.textContent !== line || !box.classList.contains('is-talking')) say(line);
    };
    scene.append(box);
  }

  function obtained(casket) {
    const { title, message, gifts } = window.TREASURE;
    const dialog = make('dialog', 'obtained');
    const close = make('button', 'obtained__close', 'Tap anywhere to close');
    close.type = 'button';
    const name = make('h2', 'gold-title', title);
    name.id = 'obtained-title';
    dialog.setAttribute('aria-labelledby', name.id);
    dialog.append(make('div', 'obtained__band', name,
      make('ul', 'obtained__gifts', ...gifts.map(([icon, label]) => {
        const seal = make('span', 'seal');
        seal.innerHTML = window.Art.glyph(icon);
        return make('li', '', seal, label);
      })),
      make('p', 'obtained__message', message)), close);
    dialog.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      dialog.remove();
      casket.focus({ preventScroll: true });
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  return { discover, awaken, guide, present: (i) => present(i), arrive() { guideAwake(true); roam(); } };
})();
