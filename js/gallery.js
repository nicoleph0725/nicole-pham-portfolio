/*
 * Project pictures on a silk handscroll: a slim button on the project's page unrolls it over the sky.
 * Swipe, use the arrows or press a moon to move along. The full moon marks the picture you are on.
 */
window.Gallery = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500 8 12l6.500 6.500"/></svg>';

  /* Silk and clouds behind the pictures, in the banners' own colours */
  const CLOUDS = () => {
    const { silk, cloud } = window.Sky;
    return silk([[-40, 150], [190, 70], [430, 150], [690, 90], [960, 170], [1240, 70]], 46, { twist: 2.6, opacity: 0.42 })
      + cloud(330, 520, 0.44, 'mist', 'swell') + cloud(860, 525, 0.42, 'mist', 'swell', -1)
      + cloud(80, 478, 0.6, 'jade', 'swell') + cloud(1120, 474, 0.64, 'jade', 'swell', -1);
  };

  function make(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }
  function control(className, label, markup) {
    const node = make('button', className);
    node.type = 'button';
    node.setAttribute('aria-label', label);
    node.innerHTML = markup;
    return node;
  }
  function picture([file, caption]) {
    const img = make('img', '');
    img.src = encodeURI(file);
    img.alt = caption;
    img.draggable = false;
    return img;
  }

  function unroll(item) {
    const last = item.pictures.length - 1;
    const frames = item.pictures.map((p) => make('figure', 'handscroll__frame', picture(p), make('figcaption', '', p[1])));
    const strip = make('div', 'handscroll__strip', ...frames);
    strip.tabIndex = 0;
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', `Pictures of ${item.title}`);

    const paper = make('div', 'handscroll__paper');
    paper.innerHTML = `<svg class="handscroll__clouds" viewBox="0 0 1200 500" preserveAspectRatio="xMinYMax slice" aria-hidden="true">${CLOUDS()}</svg>`;
    paper.append(strip);

    const back = control('handscroll__arrow', 'Previous picture', ARROW);
    const next = control('handscroll__arrow handscroll__arrow--next', 'Next picture', ARROW);
    const moons = item.pictures.map(([, caption]) => control('handscroll__moon', caption, `<svg viewBox="-12 -12 24 24" aria-hidden="true">${window.Art.moonPhase(10, 0.16)}<g class="handscroll__full">${window.Art.moonPhase(10, 0.5)}</g></svg>`));
    const shut = make('button', 'handscroll__close', 'Close');
    shut.type = 'button';

    const dialog = make('dialog', 'handscroll',
      make('div', 'handscroll__top', make('h2', 'handscroll__name', item.title), shut),
      make('div', 'handscroll__roll', make('div', 'handscroll__window', make('div', 'handscroll__window', paper)), make('i', 'handscroll__rod'), make('i', 'handscroll__rod handscroll__rod--right')),
      make('div', 'handscroll__steps', back, ...moons, next));
    dialog.setAttribute('aria-label', `Pictures of ${item.title}`);

    let at = -1;
    const middle = (frame) => frame.offsetLeft + frame.offsetWidth / 2 - strip.clientWidth / 2;
    const go = (i, behavior = calm.matches ? 'instant' : 'smooth') => strip.scrollTo({ left: middle(frames[Math.max(0, Math.min(last, i))]), behavior });
    function mark() {
      const gaps = frames.map((f) => Math.abs(middle(f) - strip.scrollLeft));
      const now = gaps.indexOf(Math.min(...gaps));
      if (now === at) return;
      at = now;
      frames.forEach((f, i) => f.classList.toggle('is-here', i === at));
      moons.forEach((m, i) => (i === at ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
      back.disabled = at === 0;
      next.disabled = at === last;
    }
    strip.addEventListener('scroll', mark, { passive: true });
    back.addEventListener('click', () => go(at - 1));
    next.addEventListener('click', () => go(at + 1));
    moons.forEach((m, i) => m.addEventListener('click', () => go(i)));
    frames.forEach((f, i) => f.addEventListener('click', () => go(i)));
    dialog.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      go(at + step);
    });

    // Turning a phone changes every width, so the same picture is brought back to the middle
    const settle = new ResizeObserver(() => go(Math.max(0, at), 'instant'));
    function rollUp() {
      if (dialog.classList.contains('is-closing')) return;
      settle.disconnect();
      dialog.classList.add('is-closing');
      setTimeout(() => dialog.close(), calm.matches ? 0 : 680);
    }
    shut.addEventListener('click', rollUp);
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); rollUp(); });
    dialog.addEventListener('click', (e) => { if (e.target.matches('.handscroll, .handscroll__top, .handscroll__steps')) rollUp(); });
    dialog.addEventListener('close', () => dialog.remove());

    document.body.append(dialog);
    dialog.showModal();
    strip.focus({ preventScroll: true });
    settle.observe(strip);
    frames.forEach((f) => { settle.observe(f); });
    mark();
    window.Chimes.tap();
  }

  /* The way in: two of the pictures peeking out beside the words */
  function button(item) {
    const peek = make('span', 'see-pictures__peek', ...item.pictures.slice(0, 2).map(picture));
    peek.setAttribute('aria-hidden', 'true');
    const node = make('button', 'see-pictures', peek, 'See the pictures');
    node.type = 'button';
    node.addEventListener('click', () => unroll(item));
    return node;
  }

  return { button };
})();
