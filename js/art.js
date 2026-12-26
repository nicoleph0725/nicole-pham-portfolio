/* Small drawings: simple logos, star ratings, moon phases, the moonlit horse and the moon casket. */
window.Art = (() => {
  /* ---- Simple line logos (24 x 24). Unknown names fall back to their initials. ---- */
  const GLYPHS = {
    python: '<path d="M16 8V6c0-2-1.600-2.600-4-2.600S8 4 8 6v2.500h5M8 8.500H6c-2 0-2.800 1.600-2.800 3.600S4 15.500 6 15.500h1.600v-1.800c0-1.500 1-2.500 2.500-2.500h3.700C15.300 11.200 16 10 16 8M8 16v2c0 2 1.600 2.600 4 2.600s4-.6 4-2.600v-2.500h-5M16 15.500h2c2 0 2.800-1.600 2.800-3.600S20 8.500 18 8.500"/><path d="M10.300 6v.1M13.700 18v.1"/>',
    java: '<path d="M5.500 11h11v3.500a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4zM16.500 12h1.300a2 2 0 0 1 0 4.200h-1.500M9 8.500c-1.500-2 1.500-2.400 0-4.800M13 8.500c-1.500-2 1.500-2.400 0-4.800M5 21h12"/>',
    scala: '<path d="M6 5.6c4.500-.4 9-1 12-2.600v3.400c-3 1.600-7.500 2.200-12 2.600zM6 11.6c4.500-.4 9-1 12-2.600v3.400c-3 1.600-7.500 2.200-12 2.600zM6 17.6c4.500-.4 9-1 12-2.600v3.400c-3 1.600-7.500 2.200-12 2.600z"/>',
    sql: '<ellipse cx="12" cy="6" rx="7" ry="2.700"/><path d="M5 6v12c0 1.500 3.100 2.700 7 2.700s7-1.200 7-2.700V6M5 12c0 1.500 3.100 2.700 7 2.700s7-1.200 7-2.700"/>',
    react: '<ellipse cx="12" cy="12" rx="9" ry="3.500"/><ellipse cx="12" cy="12" rx="9" ry="3.500" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.500" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.200" fill="#fff"/>',
    html: '<path d="M8 6.500 2.800 12 8 17.500M16 6.500l5.200 5.500-5.200 5.500M13.600 4.500l-3.200 15"/>',
    css: '<path d="M9 3.500C6.500 3.500 7 6 7 8s-.8 3.500-3 4c2.200.5 3 2 3 4s-.5 4.500 2 4.500M15 3.500c2.500 0 2 2.500 2 4.500s.8 3.500 3 4c-2.200.5-3 2-3 4s.5 4.500-2 4.500"/><path d="M12 9.500v.1M12 14.500v.1"/>',
    node: '<path d="M12 2.800 20 7.400v9.200l-8 4.600-8-4.600V7.400z"/><path d="M9 15V9.500l6 5.500V9.500"/>',
    postgresql: '<path d="M3.500 9 12 3.500 20.500 9zM5.500 9v8M10 9v8M14 9v8M18.500 9v8M4 17h16M3 20.500h18"/>',
    rest: '<path d="M4 8.500h14M14.500 4.500l4 4-4 4M20 15.500H6M9.500 11.500l-4 4 4 4"/>',
    git: '<circle cx="7" cy="5.500" r="2.200"/><circle cx="7" cy="18.500" r="2.200"/><circle cx="17" cy="9" r="2.200"/><path d="M7 7.700v8.600M17 11.200c0 3.300-5 3-9.200 5.300"/>',
    figma: '<path d="M12 3H9a3 3 0 0 0 0 6h3zM12 3h3a3 3 0 0 1 0 6h-3zM12 9H9a3 3 0 0 0 0 6h3zM12 15H9a3 3 0 1 0 3 3z"/><circle cx="15" cy="12" r="3"/>',
    docker: '<path d="M5 11h3v-3H5zM8 11h3V8H8zM11 11h3V8h-3zM8 8h3V5H8zM11 8h3V5h-3z"/><path d="M2.500 11h15c.5-1.500 1.500-2 3.500-1.700-.6 1.900-1.800 2.500-3.200 2.700C16.500 17 13 19 9 19c-4.200 0-6.500-3-6.500-8z"/>',
    'c++': '<path d="M10.800 8.400a5 5 0 1 0 0 7.200M12 12h4M14 10v4M18 12h4M20 10v4"/>',
    javascript: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M10.500 10v5.500c0 2.200-3 2.200-3.500.4M17.200 11.300c-.7-1.800-3.700-1.500-3.700.3 0 2 3.800 1.200 3.800 3.400 0 2-3.200 2.200-4 .3"/>',
    fastapi: '<circle cx="12" cy="12" r="9"/><path d="M13 6.500 8 13h3.500l-.8 4.500L16 11h-3.700z"/>',
    flask: '<path d="M9 3.500h6M10.300 3.500v6L5 18.300c-.8 1.400 0 2.700 1.500 2.700h11c1.500 0 2.300-1.300 1.500-2.700l-5.300-8.800v-6M7.500 15h9"/>',
    django: '<path d="M11 3.500v12.700c-4 1-7.500.3-7.500-3.700s3.800-5 7.500-3.700M17.500 8.500V17c0 2.500-1 3.500-3.500 4M17.500 4.500v.1"/>',
    sqlalchemy: '<ellipse cx="10" cy="6" rx="6" ry="2.400"/><path d="M4 6v11c0 1.300 2.500 2.300 5.500 2.400M16 6v3.500M4 11.500c0 1.300 2.200 2.300 5 2.400M17 12c.5 3 1.500 4 4.500 4.500-3 .5-4 1.500-4.500 4.500-.5-3-1.500-4-4.500-4.500 3-.5 4-1.500 4.500-4.500z"/>',
    'tailwind css': '<path d="M12 6C9.300 6 7.700 7.300 7 10c1-1.300 2.200-1.800 3.500-1.500.8.2 1.300.7 1.900 1.300C13.400 10.800 14.500 12 17 12c2.700 0 4.300-1.300 5-4-1 1.300-2.200 1.800-3.500 1.500-.8-.2-1.300-.7-1.900-1.300C15.600 7.200 14.500 6 12 6z"/><path transform="translate(-5 6)" d="M12 6C9.300 6 7.700 7.300 7 10c1-1.300 2.200-1.800 3.500-1.500.8.2 1.300.7 1.900 1.300C13.400 10.800 14.500 12 17 12c2.700 0 4.300-1.300 5-4-1 1.300-2.200 1.800-3.500 1.500-.8-.2-1.300-.7-1.900-1.300C15.600 7.200 14.500 6 12 6z"/>',
    bootstrap: '<rect x="3" y="3" width="18" height="18" rx="4.500"/><path d="M9 7.500h3.700a2.200 2.200 0 0 1 0 4.400H9zM9 11.900h4.200a2.300 2.300 0 0 1 0 4.600H9z"/>',
    supabase: '<path d="M13 2.500v7h7.500L11 21.500v-7H3.500z"/>',
    github: '<path d="M9 19c-4.300 1.400-4.300-2.500-6-3M15 21v-3.500c0-1 .1-1.400-.5-2 2.800-.3 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1.100-.3-3.500 1.300a12.300 12.300 0 0 0-6.200 0C6.500 2.800 5.400 3.100 5.400 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.6-.6 1.200-.5 2V21"/>',
    'github actions': '<circle cx="7" cy="7" r="4.200"/><path d="M6.200 5.500v3L8.600 7zM7 11.200v3.300A2.500 2.500 0 0 0 9.500 17h3.500M15.200 17l1.200 1.200 2-2.200"/><circle cx="16.800" cy="17" r="3.800"/>',
    'google maps platform': '<path d="M12 21.500C8 16.500 5 13 5 9.500a7 7 0 0 1 14 0c0 3.500-3 7-7 12z"/><circle cx="12" cy="9.500" r="2.500"/>',
    'gemini api': '<path d="M12 2.500c.8 6 3.500 8.700 9.500 9.500-6 .8-8.700 3.500-9.500 9.500-.8-6-3.500-8.700-9.500-9.500 6-.8 8.700-3.500 9.500-9.500z"/>',
    'tiger data': '<path d="M8 5.500C6.500 3.300 3.500 4 3.800 6.500c.1 1 .5 1.700 1.200 2.300-.8 6 1.800 11.700 7 11.700s7.800-5.700 7-11.700c.7-.6 1.100-1.300 1.200-2.300.3-2.500-2.700-3.200-4.200-1-2.500-.8-5.500-.8-8 0zM12 5v4M9.200 5.500l.6 2.500M14.800 5.500l-.6 2.500M5 13h2.500M19 13h-2.500M9 11.500v.1M15 11.500v.1M10.800 15h2.400L12 16.300z"/>',
    languages: '<path d="M8 6.500 2.800 12 8 17.500M16 6.500l5.200 5.500-5.200 5.500M13.600 4.500l-3.200 15"/>',
    frontend: '<rect x="3" y="4.500" width="18" height="15" rx="1.500"/><path d="M3 9h18M6 6.800v.1M8.500 6.800v.1M7 16l3-3 2.500 2 4.500-4"/>',
    backend: '<rect x="4" y="4" width="16" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="16" height="6.500" rx="1.500"/><path d="M7.500 7.300v.1M7.500 16.800v.1M11 7.300h5.500M11 16.800h5.500"/>',
    tools: '<path d="M14.500 6.500a4 4 0 0 1 5-3.700l-2.600 2.700.4 1.700 1.700.4 2.700-2.600a4 4 0 0 1-5.300 5L8 18.500a2 2 0 0 1-2.800-2.800z"/>',
    controller: '<path d="M7.500 7h9c3 0 4.700 4 4.700 7.500 0 3.800-3 3.600-4.700 1L15.300 14H8.700l-1.200 1.500c-1.700 2.600-4.700 2.800-4.700-1C2.800 11 4.500 7 7.500 7zM8 9v3M6.500 10.500h3M15.500 9.500v.1M17.200 11.500v.1"/>',
    brush: '<path d="M20.500 3.500 11 13l-1.500-1.500zM9.500 11.500 11 13c0 3-2.500 5-6.500 4.500 1.500-1 1-2 1.500-3.500s2-2.500 3.500-2.500M4 21c4-2.500 7 1.500 10.500-.5s4-1 5.500 0"/>',
    teapot: '<path d="M6.500 10.500h10c1 4.500-1 8-5 8s-6-3.500-5-8zM8 10.500c.5-2.500 6.500-2.500 7 0M11.500 8.500V6.800M16.500 11.500c4-1 4.500 4-.5 4.200M6.500 13C4 12.800 4.800 9.500 2.500 9"/>',
    music: '<path d="M9 17.500V5.500l10-2v12"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>',
    camera: '<path d="M3 8h4l1.500-2.500h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>',
    film: '<path d="M3.5 5h17v14h-17zM3.5 9h17M3.5 15h17M8 5v4M12 5v4M16 5v4M8 15v4M12 15v4M16 15v4"/>',
    hockey: '<path d="M18.500 3 11 15.500c-1.500 2.600-3 4-5 4-2.300 0-3.500-2-2.700-4.200M16.300 3l-7.200 11.500c-1 1.700-2 2.500-3 2.500"/><circle cx="17" cy="18" r="2.300"/>',
    running: '<circle cx="15" cy="4.500" r="2"/><path d="M6.500 9.500 10 7l4 1-2.500 6 3.500 2.500V21M11.500 14l-2 3.500H5M14 8l2 3.500h3.500"/>',
    ski: '<circle cx="14.500" cy="4" r="2"/><path d="M12.700 7.700 11 12.300l3 1.900-1.500 4.100M12.700 7.700l2.500 3.300h4M19.700 8.800 18.200 17M2.500 14.500l15 5.700c1.600.6 3 .2 3.800-1.100"/>',
    game: '<path d="M8 7.500h8c2.600 0 4 1.800 4.600 4.500l.9 4.200c.5 2.500-2.300 3.700-3.900 1.800l-2.100-2.500h-7L6.400 18c-1.600 1.900-4.400.7-3.900-1.800l.9-4.200C4 9.300 5.400 7.500 8 7.500zM8.500 9.800v3.400M6.800 11.500h3.400M15.300 12.700v.1M17.200 10.500v.1M12 7.500V6c0-1.500 2-1 2-2.500"/>',
    php: '<ellipse cx="12" cy="12" rx="10" ry="6.500"/><path d="M6 15.500V10h1.500a1.500 1.500 0 0 1 0 3H6M10.700 8v5M10.700 10.700c1-1 2.600-.8 2.600.6V13M15.300 15.500V10h1.500a1.500 1.500 0 0 1 0 3h-1.500"/>',
    book: '<path d="M12 6.500C9.500 4.800 6.500 4.500 3 5v13c3.500-.5 6.500-.2 9 1.500 2.500-1.700 5.500-2 9-1.500V5c-3.500-.5-6.500-.2-9 1.500zM12 6.500v13"/>',
    scroll: '<path d="M6.500 4.500h11v15h-11zM4.500 4.500h15M4.500 19.500h15M9.500 9h5M9.500 12h5M9.500 15h3"/>',
    letter: '<path d="M3 6h18v12.500H3zM3 6.500l9 7 9-7"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3.500 19c0-3.500 2.300-5.500 5.500-5.500s5.500 2 5.500 5.500M15 5.500a3 3 0 0 1 0 5.200M17 14c2.300.7 3.500 2.500 3.500 5"/>',
    code: '<path d="M8 6.500 2.800 12 8 17.500M16 6.500l5.200 5.500-5.200 5.500M13.600 4.500l-3.200 15"/>',
    moon: '<path d="M15.500 3.500A9 9 0 1 0 20.500 15 7.500 7.500 0 0 1 15.500 3.500z"/>',
    ribbon: '<path d="M3 8c4-5 7 4 11 1s5-4 7-3M3 12c4-5 7 4 11 1s5-4 7-3M3 8v4M21 6v4M6 17c3-2 5 2 8 0s4-1 5 0"/>',
    lantern: '<path d="M9 5.500h6M8 8h8c2.500 3 2 6.500 0 8.500H8C6 14.500 5.500 11 8 8zM12 3v2.500M12 16.500V21M9.500 16.500V19M14.500 16.500V19M12 8v8.500"/>',
  };
  Object.assign(GLYPHS, { sqlite: GLYPHS.sql, 'rest apis': GLYPHS.rest });
  function glyph(name) {
    const drawn = GLYPHS[name.toLowerCase()];
    const letters = name.replace(/[^A-Za-z]/g, '');
    const initials = (name.match(/[A-Z]/g) || [letters[0]]).slice(0, 2).join('');
    return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${drawn || `<text x="12" y="16.200" text-anchor="middle">${initials}</text>`}</svg>`;
  }

  const FIVE = 'M10 1.500 12.600 7.200 18.800 7.900 14.200 12.100 15.500 18.200 10 15.100 4.500 18.200 5.800 12.100 1.200 7.900 7.400 7.200Z';
  const stars = (n) => `<svg class="stars" viewBox="0 0 ${n * 20} 20" role="img" aria-label="${n} stars" style="--n:${n}">${
    Array.from({ length: n }, (_, i) => `<path transform="translate(${i * 20})" d="${FIVE}"/>`).join('')}</svg>`;

  /* The moon at one point of its cycle: 0 is new, .5 is full */
  function moonPhase(r, phase) {
    const lit = Math.cos(phase * Math.PI * 2); // 1 new, -1 full
    const bulge = Math.abs(lit) * r;
    const right = phase <= 0.5 ? 1 : 0;
    const d = `M0 ${-r}A${r} ${r} 0 0 ${right} 0 ${r}A${bulge} ${r} 0 0 ${lit < 0 ? right : 1 - right} 0 ${-r}Z`;
    return `<circle r="${r}" fill="#1B5546" stroke="#D9B658" stroke-width="1.200"/><path d="${d}" fill="#FFF4BC"/>`;
  }

  /* A white horse made of moonlight: one soft silhouette with crescent horns, a long curling mane and a gold cord, running on clouds */
  function runner() {
    // One still leap: each leg is [turn at the hip or shoulder, bend below it]
    const leg = (x, y, upper, lower, knee, [turn, bend]) => `<g transform="rotate(${turn} ${x} ${y})"><path d="${upper}"/><g transform="rotate(${bend} ${knee[0]} ${knee[1]})"><path d="${lower}"/></g></g>`;
    const hind = (pose) => leg(76, 82, 'M58 76C58 64 94 64 95 82 95 96 84 104 78 118L70 118C70 106 60 92 58 76Z', 'M69 113C72 111 77 112 79 116 79 126 80 134 82 143L88 150H76C75 138 71 126 69 113Z', [74, 116], pose);
    const fore = (pose) => leg(146, 86, 'M134 82C134 70 159 70 159 82 159 96 152 106 151 118L143 118C143 106 135 96 134 82Z', 'M143 114C145 111 150 111 151 114 151 126 150 134 152 143L158 150H146C146 138 144 126 143 114Z', [147, 116], pose);
    return `<svg viewBox="-90 -10 320 175" aria-hidden="true">
      <defs><linearGradient id="run-mist" gradientUnits="userSpaceOnUse" x1="-66" y1="0" x2="74" y2="0"><stop offset="0" stop-color="#F4FBEA" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFA"/></linearGradient>
        <linearGradient id="run-mane" gradientUnits="userSpaceOnUse" x1="-10" y1="0" x2="150" y2="0"><stop offset="0" stop-color="#F8EFC8" stop-opacity=".12"/><stop offset=".35" stop-color="#FBF4D6" stop-opacity=".85"/><stop offset="1" stop-color="#FFFAE4"/></linearGradient></defs>
      <g fill="none" stroke="url(#run-mist)" stroke-linecap="round" stroke-width="3">
        <path d="M150 158C120 146 96 164 66 154 40 146 26 126 4 134-12 140-8 160 8 156 18 153 14 143 6 146"/><path d="M96 162C60 172 30 158 0 164-30 170-52 156-68 160"/><path d="M34 122C10 114-14 104-34 112-48 118-44 134-32 131-25 129-27 122-33 123" stroke-width="2.2"/></g>
      <g><path d="M138 16C104 6 84 30 50 26 24 23 6 6-28 16" fill="none" stroke="#EBC75E" stroke-width="2.2" stroke-linecap="round"/><path d="M-26 11-48 14-54 20-44 22ZM-56 17-78 18-86 26-74 28Z" fill="#F2D273"/></g>
      <g fill="#FFFFFA" transform="rotate(-4 110 84)">
        <g opacity=".72">${hind([28, 14])}${fore([-34, 52])}</g>
        <g fill="url(#run-mist)"><path d="M62 70C40 46 14 62-14 46-30 38-48 44-62 54-44 52-34 58-20 64 2 74 14 70 24 74 6 76-14 74-36 86-8 82 18 92 38 86 50 84 58 82 64 78Z"/></g>
        <path d="M58 82C56 66 72 60 92 63 110 66 122 62 134 53 146 43 154 30 168 23L170 12 177 22C185 26 191 34 198 43 202 48 199 54 194 54 188 54 183 50 177 51 172 56 170 66 164 78 160 92 148 99 132 100 116 101 104 97 92 97 74 99 60 96 58 82Z"/>
        <path d="M181 26C189 22 194 14 194 3 202 13 200 27 188 33Z" fill="#F6DC86"/><path d="M168 20C167 10 170 3 174-3 180 4 182 13 179 22Z" fill="#FFFFFA"/>
        <g fill="url(#run-mane)"><path d="M150 40C132 38 122 58 102 60 84 62 70 54 52 66 38 76 20 78 2 70 16 90 44 90 62 78 76 70 90 76 106 70 124 64 142 62 154 48Z"/><path d="M175 19C160 0 136 4 122 18 108 32 92 22 70 32 52 40 42 56 25 53 13 50 15 37 26 39 14 29-1 40 5 54 14 72 44 66 60 55 74 46 86 52 98 48 112 46 122 50 136 50 152 48 164 34 175 19Z"/><path d="M168 18C150 12 134 18 122 28 108 38 94 32 78 38M148 40C130 42 122 52 106 56" fill="none" stroke="#E8CF84" stroke-width="1.1" stroke-linecap="round" opacity=".75"/></g>
        ${hind([44, 12])}${fore([-60, 10])}
      </g></svg>`;
  }

  /* A round jade casket whose clasp is the moon */
  const casket = () => `<svg viewBox="0 0 120 104" aria-hidden="true">
    <defs><radialGradient id="ca-glow"><stop offset="0" stop-color="#FFFBE0"/><stop offset=".45" stop-color="#FFE995" stop-opacity=".6"/><stop offset="1" stop-color="#FFE995" stop-opacity="0"/></radialGradient>
      <linearGradient id="ca-jade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A5DCBD"/><stop offset=".5" stop-color="#4E9F83"/><stop offset="1" stop-color="#226250"/></linearGradient></defs>
    <circle class="casket__light" cx="60" cy="50" r="50" fill="url(#ca-glow)"/>
    <g stroke="#E2BC59" stroke-width="2.400" stroke-linejoin="round"><path d="M16 54H104C104 78 90 92 60 92S16 78 16 54Z" fill="url(#ca-jade)"/><path d="M42 91H78L84 99H36Z" fill="#C5973A"/>
      <g class="casket__lid"><path d="M14 54C16 30 34 18 60 18S104 30 106 54Z" fill="url(#ca-jade)"/><path d="M60 18C55 13 56 7 62 5 60 10 66 11 67 7 70 13 66 18 60 18Z" fill="#F0D27C"/>
        <path d="M26 46C28 32 44 30 45 40 45 46 37 46 38 41M94 46C92 32 76 30 75 40 75 46 83 46 82 41" fill="none" stroke-linecap="round"/><path d="M12 50H108V57H12Z" fill="#E7C564" stroke-width="1"/></g></g>
    <g transform="translate(60 57)"><circle r="12" fill="#B98630" stroke="#FFEDB0" stroke-width="1.600"/><circle r="9" fill="#FFF6CB"/><path d="M0-9A9 9 0 1 0 9 0 7 7 0 0 1 0-9Z" fill="#8CCBAE"/></g></svg>`;

  return { glyph, stars, moonPhase, runner, casket };
})();
