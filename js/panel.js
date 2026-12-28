/* Turns an entry from content.js into one of Zibai's pages: scrolls, almanac, journey, stack, bag, talk. */
window.Panel = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children.filter(Boolean));
    return node;
  }

  /* Trusted drawings from art.js and sky.js only; content always goes in as text */
  function art(className, markup) {
    const node = el('span', className);
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = markup;
    return node;
  }
  const seal = (icon, className = 'seal') => art(className, window.Art.glyph(icon));
  const starRow = (n) => {
    const node = el('span', 'star-row');
    node.innerHTML = window.Art.stars(n);
    return node;
  };
  const list = (className, items = []) => items.length > 0 && el('ul', className, ...items.map((t) => el('li', '', t)));

  function goldLink(href, label) {
    const a = el('a', 'gold-button', label);
    a.href = href;
    if (/^https?:/.test(href)) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    return a;
  }

  function live(className) {
    const node = el('div', className);
    node.setAttribute('aria-live', 'polite');
    return node;
  }

  /* Buttons where exactly one is chosen, moved between with the arrow keys as well as clicks */
  function chooser(buttons, onChoose, first = 0) {
    const choose = (i, quiet) => {
      buttons.forEach((b, n) => {
        b.setAttribute('aria-pressed', String(n === i));
        b.classList.toggle('is-chosen', n === i);
      });
      onChoose(i, quiet);
      if (!quiet) window.Chimes.tap();
    };
    buttons.forEach((b, i) => {
      b.type = 'button';
      b.addEventListener('click', () => choose(i));
      b.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (i + step + buttons.length) % buttons.length;
        buttons[next].focus();
        choose(next);
      });
    });
    choose(first, true);
  }

  /*
   * A banner is drawn from some 160 little shapes, far too many to rebuild on every visit. While the page is idle
   * each one is turned into a single picture, and from then on that is what hangs here.
   */
  const stills = new Map(); // drawing -> its canvas, once ready
  function scrollArt(drawing, hasPhoto) {
    const node = art('scroll__art', stills.get(drawing) ? '' : drawing);
    if (stills.get(drawing)) node.append(stills.get(drawing));
    else if (!hasPhoto) stills.set(drawing, null); // a photo is one shape already
    return node;
  }
  async function prepare(sections) {
    sections.filter((s) => s.kind === 'scrolls').forEach((s) => s.items.forEach(hangingScroll));
    for (const drawing of stills.keys()) {
      if (!stills.get(drawing)) stills.set(drawing, await window.Bake.still(drawing, 230, 0.04).catch(() => null));
    }
  }

  /* The page that describes whatever is chosen (projects and hobbies) */
  function sheet(item) {
    return el('article', 'sheet gilt',
      el('header', 'sheet__head', item.icon && seal(item.icon), el('div', '', el('h3', '', item.title), el('p', 'sheet__type', item.type)), starRow(item.stars)),
      el('p', '', item.text),
      item.pictures?.length > 0 && window.Gallery.button(item),
      list('gems', item.points),
      item.tags && el('ul', 'chips', ...item.tags.map((t) => el('li', 'chip', seal(t, 'chip__logo'), t))),
      item.flavour && el('p', 'sheet__flavour', item.flavour),
      item.href ? goldLink(item.href, item.link || 'View project') : item.href === '' && el('p', 'sheet__pending', 'Link coming soon'));
  }

  /* ---- Projects: tall frames hung on silk cords beneath the moon, each under its own phase ---- */
  const FRAME = 'M100 5C112 28 150 34 174 44 188 50 192 60 192 78V422C192 440 188 450 174 456 150 466 112 472 100 495 88 472 50 466 26 456 12 450 8 440 8 422V78C8 60 12 50 26 44 50 34 88 28 100 5Z';
  const PHASES = [0.5, 0.36, 0.2, 0.64, 0.8];
  function hangingScroll(item, i) {
    const id = `scroll-${i}`;
    const drift = i % 2 ? -1 : 1;
    const picture = item.image
      ? `<image href="${encodeURI(item.image)}" width="200" height="500" preserveAspectRatio="xMidYMid slice"/>`
      : `<rect width="200" height="500" fill="url(#${id}-air)"/>
        <g fill="none" stroke="#E8CB74"><circle cx="100" cy="170" r="66" opacity=".7"/><circle cx="100" cy="170" r="78" stroke-dasharray="1 7" stroke-linecap="round" stroke-width="2.400" opacity=".8"/><circle cx="100" cy="170" r="112" opacity=".3"/></g>
        <circle cx="100" cy="170" r="104" fill="url(#${id}-glow)"/><g transform="translate(100 170)">${window.Art.moonPhase(54, PHASES[i % PHASES.length])}</g>
        ${window.Sky.silk([[-30, 250 + i * 14], [40, 215], [110, 262], [170, 232], [230, 262]], 20, { twist: 2.2, phase: i, opacity: 0.75, tone: i ? 'jade' : 'gold' })}
        ${window.Sky.cloud(drift > 0 ? 46 : 154, 318, 0.36, ['gold', 'mist', 'coral'][i % 3], 'plume', drift)}
        ${window.Sky.cloud(drift > 0 ? 160 : 40, 352, 0.4, 'jade', 'swell', drift)}${window.Sky.cloud(drift > 0 ? 34 : 166, 402, 0.42, 'deep', 'swell', drift)}`;
    const drawing = `<svg viewBox="0 0 200 500">
        <defs><clipPath id="${id}-shape"><path d="${FRAME}"/></clipPath>
          <linearGradient id="${id}-air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3B31"/><stop offset=".6" stop-color="#3B8069"/><stop offset="1" stop-color="#C9C777"/></linearGradient>
          <radialGradient id="${id}-glow"><stop offset=".4" stop-color="#FFF3AE" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3AE" stop-opacity="0"/></radialGradient>
          <linearGradient id="${id}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#0B2E27" stop-opacity="0"/><stop offset=".84" stop-color="#0B2E27" stop-opacity=".94"/></linearGradient>
          <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".3" stop-color="#D9A93F"/><stop offset=".52" stop-color="#FFF0B0"/><stop offset=".78" stop-color="#C08A2B"/><stop offset="1" stop-color="#FFE9A3"/></linearGradient></defs>
        <g clip-path="url(#${id}-shape)">${picture}<rect width="200" height="500" fill="url(#${id}-shade)"/></g>
        <path d="${FRAME}" fill="none" stroke="url(#${id}-gold)" stroke-width="6"/>
        <path d="${FRAME}" transform="translate(100 250) scale(.91 .962) translate(-100 -250)" fill="none" stroke="url(#${id}-gold)" stroke-width="1.400"/>
        <circle cx="100" cy="21" r="8" fill="#FFF4BC" stroke="#B98228" stroke-width="2"/></svg>`;
    const button = el('button', 'scroll',
      art('scroll__glow', `<svg viewBox="0 0 200 500" fill="none">${[30, 25, 20.5, 16.5, 13, 10].map((w, k) => `<path d="${FRAME}" stroke="${k > 3 ? '#FFEFAE' : '#FFCB52'}" stroke-width="${w}" stroke-opacity="${(0.1 + k * 0.07).toFixed(2)}" stroke-linejoin="round"/>`).join('')}</svg>`),
      scrollArt(drawing, Boolean(item.image)),
      el('span', 'scroll__words', el('span', 'scroll__name', item.title), el('span', 'scroll__type', item.type), starRow(item.stars)));
    button.style.setProperty('--n', i);
    button.style.setProperty('--drop', `${[0, 44, 14, 52, 6][i % 5]}px`);
    return button;
  }
  function scrolls(section) {
    const cards = section.items.map(hangingScroll);
    const detail = live('detail');
    const node = el('div', 'menu menu--scrolls', el('div', 'scrolls', ...cards), detail);
    chooser(cards, (i) => {
      detail.replaceChildren(sheet(section.items[i]));
      const row = cards[i].parentNode; // on phones the row slides sideways to bring the chosen one to the middle
      row.scrollTo({ left: cards[i].offsetLeft - row.offsetLeft - (row.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' });
    });
    return node;
  }

  /* ---- Hobbies: a tray of small things ---- */
  /* Behind each hobby's logo: a ring, and clouds the name rests on */
  const cardArt = () => `<svg viewBox="0 0 128 262" preserveAspectRatio="xMidYMax slice">
      <g transform="translate(64 88)"><circle r="50" fill="#FFF3AE" opacity=".14"/><circle r="45" fill="none" stroke="#FFE59A" stroke-width="1.300"/><circle r="52" fill="none" stroke="#FFE59A" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/></g>
      ${window.Sky.cloud(20, 184, 0.3, 'gold', 'plume')}${window.Sky.cloud(112, 178, 0.3, 'jade', 'swell', -1)}
      <path d="M0 156Q64 176 128 156V262H0Z" fill="url(#card-dusk)"/></svg>`;

  function bag(section) {
    const tiles = section.items.map((item, i) => {
      const tile = el('button', 'tile', art('tile__art', cardArt()), seal(item.icon, 'tile__logo'), el('span', 'tile__label', item.title), starRow(item.stars));
      tile.style.setProperty('--k', i - (section.items.length - 1) / 2); // place in the fan, 0 is the middle
      return tile;
    });
    const detail = live('detail');
    const node = el('div', 'menu menu--bag', el('div', 'bag', ...tiles), detail);
    node.style.setProperty('--n', tiles.length);
    chooser(tiles, (i) => detail.replaceChildren(sheet(section.items[i])));
    return node;
  }

  /* ---- Experience: a moonlit horse runs along the silk to the role you pick, then fades ---- */
  const ROAD = [[-30, 150], [110, 92], [290, 170], [500, 96], [700, 168], [880, 84], [1030, 130]];
  function journey(section) {
    const line = window.Sky.spline(ROAD, 200);
    const spot = (t) => line[Math.round(t * 200)];
    const stops = section.items.map((_, i) => 0.13 + (0.74 * i) / Math.max(1, section.items.length - 1));
    const put = (node, t) => {
      const [x, y] = spot(t);
      node.style.left = `${x / 10}%`;
      node.style.top = `${(y / 260) * 100}%`;
    };
    const lamps = section.items.map((item, i) => {
      const lamp = el('button', 'lamp', art('lamp__light', window.Sky.LANTERN), el('span', 'lamp__name', item.title));
      put(lamp, stops[i]);
      return lamp;
    });
    const horse = art('rider run', window.Art.runner());
    const road = el('div', 'road', art('road__silk', `<svg viewBox="0 0 1000 260" preserveAspectRatio="none">${window.Sky.silk(ROAD, 40, { twist: 5, opacity: 0.95 })}</svg>`), ...lamps, horse);
    const page = live('gilt journey-page');
    let at = stops[stops.length - 1];
    let glide;
    function ride(to, quiet) {
      const from = at;
      at = to;
      glide?.cancel();
      if (quiet || calm.matches || from === to) return;
      horse.classList.toggle('is-left', to < from);
      const [w, h] = [road.clientWidth / 1000, road.clientHeight / 260];
      const frames = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const [x, y] = spot(from + (to - from) * t);
        return { transform: `translate(${x * w}px, ${y * h}px)`, opacity: 0.95 * Math.min(1, t / 0.18, (1 - t) / 0.26) };
      });
      glide = horse.animate(frames, { duration: 1300 + 1500 * Math.abs(to - from), easing: 'cubic-bezier(.35, .1, .5, 1)' });
    }
    chooser(lamps, (i, quiet) => {
      const item = section.items[i];
      ride(stops[i], quiet);
      page.replaceChildren(el('article', '',
        el('div', '', el('h3', '', item.title), el('p', 'meta', item.meta), el('p', '', item.text), item.href && goldLink(item.href, item.link || 'Take a look')),
        el('div', '', list('gems', item.goals), el('p', 'label', 'Gathered along the way'), el('ul', 'chips', ...item.gained.map((t) => el('li', 'chip', t))))));
    }, lamps.length - 1);
    return el('div', 'menu menu--journey', road, page);
  }

  /* ---- Tech stack: four gilded tablets around one star ---- */
  function stack(section) {
    const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    const tablets = section.items.map((group, i) => el('section', 'tablet gilt',
      el('p', 'tablet__numeral', NUMERALS[i]),
      el('div', 'tablet__head', seal(group.icon), el('div', '', el('h3', '', group.title), el('p', '', group.text))),
      el('ul', 'chips', ...group.tools.map((t) => el('li', 'chip', seal(t, 'chip__logo'), t)))));
    return el('div', 'menu menu--stack', ...tablets, tablets.length === 4 && el('span', 'stack__star'));
  }

  /* ---- Academics: the moon almanac, with a tab for each chapter and moons that fill ---- */
  function modules(item) {
    const top = item.top || [];
    const rest = item.modules.filter((name) => !top.some(([best]) => best === name));
    const row = (n, ...inside) => {
      const node = el('li', 'almanac__row', ...inside);
      node.style.setProperty('--n', n);
      return node;
    };
    return el('div', 'almanac__rows',
      top.length && el('h4', 'label almanac__heading', `Top ${top.length} modules`),
      top.length && el('ol', 'almanac__top', ...top.map(([name, score], n) => row(n, el('span', 'almanac__rank', String(n + 1)), el('span', 'almanac__module', name), el('strong', 'almanac__score', score)))),
      el('h4', 'label almanac__heading', top.length ? 'Other modules' : item.text),
      el('ul', 'almanac__modules', ...rest.map((name, n) => row(n + top.length, art('almanac__moon', '<i></i>'), name))));
  }
  function almanac(section) {
    const tabs = section.items.map((item, i) => {
      const tab = el('button', 'almanac__tab', item.title);
      tab.style.setProperty('--n', i);
      return tab;
    });
    const page = live('almanac__page gilt');
    chooser(tabs, (i) => {
      const item = section.items[i];
      const ring = section.items.map((_, n) => `<g transform="rotate(${(n * 360) / section.items.length}) translate(0 -84)">${window.Art.moonPhase(n === i ? 12 : 8, n === i ? 0.5 : 0.18)}</g>`).join('');
      page.replaceChildren(
        el('div', 'almanac__cover',
          art('almanac__dial', `<svg viewBox="-104 -104 208 208"><g fill="none" stroke="#D3A645"><circle r="84" stroke-width="1.600"/><circle r="66" stroke-dasharray="1 6" stroke-linecap="round" stroke-width="2.200"/></g><circle r="54" fill="#1C5E4C" stroke="#E2BC59" stroke-width="3"/><text y="17">${item.numeral || ''}</text>${item.numeral ? '' : `<path d="${window.Celestial.starPath(34)}" fill="#FFEDAE"/>`}${ring}</svg>`),
          el('h3', '', item.title), item.meta && el('p', 'meta', item.meta),
          item.grade && el('p', 'almanac__grade', el('span', '', 'Year average'), el('strong', '', item.grade))),
        item.modules ? modules(item) : el('div', 'almanac__rows almanac__uni',
          el('p', 'almanac__name', item.name), el('p', 'almanac__course', item.course), el('p', 'almanac__date', item.date),
          item.text && el('p', '', item.text), item.path && moonPath(item)));
    });
    return el('div', 'menu menu--almanac', el('div', 'almanac', el('div', 'almanac__tabs', ...tabs), page));
  }

  /* The degree as a waxing moon: a sliver in the first year, full at graduation */
  function moonPath({ path, now }) {
    return el('ol', 'moon-path', ...path.map(([name, line], i) => {
      const phase = 0.5 * ((i + 1) / path.length) ** 0.8;
      const step = el('li', i + 1 > now ? 'is-ahead' : i + 1 === now ? 'is-now' : '',
        art('moon-path__moon', `<svg viewBox="-30 -30 60 60">${window.Art.moonPhase(23, phase)}</svg>`),
        el('span', 'moon-path__name', name), el('span', 'moon-path__line', line));
      if (i + 1 === now) step.setAttribute('aria-current', 'step');
      return step;
    }));
  }

  /* ---- Contact: a conversation with Zibai ---- */
  let typing = 0;
  let parting = 0;
  function talk(section, { leave }) {
    const spoken = el('p', 'talk__line');
    spoken.setAttribute('aria-hidden', 'true');
    const heard = live('sr-only');
    let full = '';
    const finish = () => {
      clearInterval(typing);
      spoken.textContent = full;
    };
    function say(text) {
      clearInterval(typing);
      full = text;
      heard.textContent = text;
      if (calm.matches) return finish();
      let n = 0;
      spoken.textContent = '';
      typing = setInterval(() => {
        spoken.textContent = full.slice(0, ++n);
        if (n >= full.length) clearInterval(typing);
      }, 22);
    }
    const chibi = el('img', 'talk__zibai');
    chibi.src = 'assets/zibai.webp';
    chibi.alt = '';
    chibi.width = chibi.height = 340;
    const choices = el('div', 'options');
    const quiet = (label, act) => {
      const button = el('button', 'keepsake__quiet', label);
      button.type = 'button';
      button.addEventListener('click', () => {
        window.Chimes.tap();
        act();
      });
      return button;
    };

    function download(item, className) {
      const a = el('a', className, 'Download');
      a.href = item.href;
      a.download = '';
      a.addEventListener('click', () => window.Chimes.tap());
      return a;
    }
    /* The CV, unrolled over the clouds */
    function unroll(item) {
      const page = el('img', 'unrolled__page');
      page.src = item.preview;
      page.alt = "Nicole's CV. The download has the same page as text.";
      const sheet = el('div', 'unrolled__sheet', page);
      sheet.tabIndex = 0;
      const shut = el('button', 'unrolled__close', 'Close');
      shut.type = 'button';
      const dialog = el('dialog', 'unrolled', el('div', 'unrolled__bar', el('h2', 'unrolled__name', item.name), download(item, 'gold-button'), shut), sheet);
      dialog.setAttribute('aria-label', item.name);
      shut.addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
      dialog.addEventListener('close', () => dialog.remove());
      document.body.append(dialog);
      dialog.showModal();
    }

    /* What Zibai hands over once she has answered: a card tied with silk, with the way there on it */
    function keepsake(item, back) {
      const [small, action] = item.card;
      const name = item.name || item.href.replace(/^(mailto:|https?:\/\/(www\.)?)/, '');
      const go = item.preview ? el('button', 'gold-button', action) : goldLink(item.href, action);
      go.addEventListener('click', () => {
        window.Chimes.tap();
        if (item.preview) unroll(item);
      });
      const address = el('p', 'keepsake__name', name);
      const copy = item.copied && quiet('Copy address', async () => {
        try {
          await navigator.clipboard.writeText(name);
          say(item.copied);
        } catch {
          window.getSelection().selectAllChildren(address); // no clipboard access: leave it selected instead
        }
      });
      return el('div', 'keepsake',
        art('keepsake__silk', `<svg viewBox="0 0 400 90" preserveAspectRatio="none">${window.Sky.silk([[-20, 52], [90, 26], [200, 54], [310, 28], [420, 50]], 24, { twist: 2, opacity: 0.9 })}</svg>`),
        seal(item.icon, 'keepsake__seal'),
        el('p', 'keepsake__small', small), address,
        el('div', 'keepsake__ways', go, copy, item.preview && download(item, 'keepsake__quiet')), quiet(section.again, back));
    }

    const options = section.items.map((item) => {
      const option = el('button', 'option', seal(item.icon, 'option__logo'), item.title);
      option.type = 'button';
      option.addEventListener('click', () => {
        window.Chimes.tap();
        if (!item.href) return say(item.pending);
        say(item.reply);
        if (!calm.matches) chibi.animate([{ translate: '0 0' }, { translate: '0 -16px', offset: 0.4 }, { translate: '0 0' }], { duration: 520, easing: 'ease-out' });
        const card = keepsake(item, () => {
          say(section.greeting);
          choices.replaceChildren(...options, bye);
          option.focus({ preventScroll: true });
        });
        choices.replaceChildren(card);
        choices.closest('#panel-scroll').scrollTop = 0;
        card.querySelector('.gold-button').focus({ preventScroll: true });
      });
      return option;
    });
    const bye = el('button', 'option option--bye', seal('moon', 'option__logo'), section.farewell);
    bye.type = 'button';
    bye.addEventListener('click', () => {
      window.Chimes.tap();
      choices.classList.add('is-done');
      choices.inert = true;
      say(section.goodbye);
      if (!calm.matches) chibi.animate([0, -7, 6, -7, 6, 0].map((turn) => ({ rotate: `${turn}deg` })), { duration: 1500, easing: 'ease-in-out' });
      // Leave once she has finished speaking, unless the visitor has already gone
      parting = setTimeout(() => {
        if (document.documentElement.classList.contains('panel-open')) leave();
      }, (calm.matches ? 1500 : section.goodbye.length * 24) + 1500);
    });
    choices.append(...options, bye);
    const box = el('div', 'talk__box gilt', chibi, el('div', 'talk__words', el('h3', '', section.speaker), spoken, heard));
    box.addEventListener('click', finish);
    say(section.greeting);
    return el('div', 'menu menu--talk', choices, box);
  }

  const MENUS = { scrolls, almanac, journey, stack, bag, talk };

  /* Just the name of a section, with an empty page under it */
  function clear(section, { title, icon, body, scroll }) {
    clearInterval(typing);
    clearTimeout(parting);
    title.textContent = section.label;
    icon.src = section.icon;
    body.replaceChildren();
    scroll.scrollTop = 0;
  }

  function render(section, { title, icon, body, scroll }, actions) {
    clearInterval(typing);
    clearTimeout(parting);
    title.textContent = section.label;
    icon.src = section.icon;
    body.replaceChildren(MENUS[section.kind](section, actions));
    scroll.scrollTop = 0;
  }

  return { render, clear, prepare };
})();
