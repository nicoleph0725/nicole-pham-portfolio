/*
 * Chimes: Web Audio interface sounds (no audio files needed). Hovering is silent.
 *
 *   Chimes.open(i)    a struck triangle with a little run of chimes, one note per star
 *   Chimes.close()    two soft triangle taps stepping down
 *   Chimes.intro(s)   the entrance: a wind that swirls up for s seconds, then opens into light
 *   Chimes.tap(), unlock(n), gift()   small, quiet moments
 *   Chimes.wake()     resolves to true once the browser lets us make sound
 *   Chimes.setEnabled(bool)
 *
 * To use your own sounds later, put a path in SAMPLES, e.g.
 *   open: 'assets/audio/open.mp3'
 * and that file plays instead of the synthesized version.
 */
window.Chimes = (() => {
  const SAMPLES = { intro: null, open: null, close: null };
  const VOLUME = 0.16; // the loudness of everything, 0 to 1
  const REVERB = 0.6;
  const ECHO = 0.08;
  // D major pentatonic, D6 upwards: any of these ring sweetly together
  const NOTES = [1174.66, 1318.51, 1479.98, 1760, 1975.53, 2349.32, 2637.02, 2959.96, 3520, 3951.07];

  /*
   * How a steel triangle rings: [frequency ratio, loudness, fade in seconds].
   * The uneven ratios are what make it sound like metal rather than a flute or piano.
   */
  const TRIANGLE = [
    [0.5, 0.16, 0.05], // a little body, so it never sounds thin
    [1, 0.8, 0.075],
    [2.756, 0.6, 0.06],
    [5.404, 0.34, 0.045],
    [8.933, 0.15, 0.025],
  ];

  let ctx, master, strike, sky, noise;
  let enabled = true;
  try { enabled = localStorage.getItem('sound') !== 'off'; } catch {}

  /* Browsers only allow audio after a user gesture, so build the graph on the first one. */
  function unlock() {
    if (!enabled) return;
    if (!ctx) build();
    // iPhones also have an 'interrupted' state, after a call or a trip to another app
    if (!ctx || ctx.state === 'running') return;
    const nudge = ctx.createBufferSource(); // one silent sample: older iPhones only wake up once something plays
    nudge.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    nudge.connect(ctx.destination);
    nudge.start();
    return ctx.resume().catch(() => {});
  }
  /* Made while the opening waits, so the first click never stalls. It stays silent until that click. */
  function prepare() { if (enabled && !ctx) try { build(); } catch {} }
  async function wake() {
    await Promise.race([unlock(), new Promise((resolve) => setTimeout(resolve, 300))]);
    return Boolean(ctx) && ctx.state === 'running';
  }
  // touchend and click matter on iPhones, where a finger going down is not enough to allow sound
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((type) =>
    window.addEventListener(type, unlock, { capture: true, passive: true }));

  function gain(value) {
    const node = ctx.createGain();
    node.gain.value = value;
    return node;
  }

  function filter(type, frequency, q = 0.5) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  }

  /* strike goes to the speakers directly, and also through a bright hall and a soft left/right echo */
  function build() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = gain(VOLUME);
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);

    strike = gain(1);
    strike.connect(master);

    const reverb = ctx.createConvolver();
    reverb.buffer = hall(0.35, 0.055);
    strike.connect(reverb);
    // highpass: no low rumble in the tail
    reverb.connect(filter('highpass', 600)).connect(gain(REVERB)).connect(master);

    [[0.07, -0.75], [0.1, 0.75]].forEach(([time, side]) => {
      const delay = ctx.createDelay(1);
      delay.delayTime.value = time;
      const soften = filter('lowpass', 6000);
      const pan = ctx.createStereoPanner();
      pan.pan.value = side;
      strike.connect(delay).connect(soften);
      soften.connect(gain(0.1)).connect(delay); // each repeat is quieter and softer
      soften.connect(pan);
      pan.connect(gain(ECHO)).connect(master);
    });
    prepareIntro();
  }

  /* Made ahead of time, so nothing heavy happens as the entrance starts */
  function prepareIntro() {
    noise = breath();
    sky = ctx.createConvolver(); // a far bigger hall than the one for clicks
    sky.buffer = hall(3, 0.75);
    sky.connect(filter('highpass', 350)).connect(gain(0.5)).connect(master);
  }

  /* Impulse response of a bright, open hall: smooth decaying stereo noise */
  function hall(seconds, decay) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        const bloom = Math.min(1, t / 0.008); // eases in, so the strike itself stays crisp
        data[i] = (Math.random() * 2 - 1) * bloom * Math.exp(-t / decay);
      }
    }
    return impulse;
  }

  const ready = () => enabled && ctx && ctx.state !== 'closed';

  function sample(name) {
    if (!SAMPLES[name]) return false;
    const audio = new Audio(SAMPLES[name]);
    audio.volume = VOLUME;
    audio.play().catch(() => {});
    return true;
  }

  /* One pure tone that is struck instantly and then rings down naturally */
  function ring(freq, at, level, seconds, pan, out = strike) {
    const t = ctx.currentTime + 0.005 + at;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.frequency.value = freq;
    panner.pan.value = pan;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + 0.0015);
    env.gain.setTargetAtTime(0, t + 0.0015, seconds);
    osc.connect(env).connect(panner).connect(out);
    osc.start(t);
    osc.stop(t + seconds * 8);
  }

  /* Tap a triangle. Every tone is a close pair, a few beats apart: that is the shimmer of real metal. */
  function triangle(note, { at = 0, level = 0.3, length = 1, pan = 0 } = {}) {
    TRIANGLE.forEach(([ratio, loudness, seconds], n) => {
      const freq = note * ratio;
      if (freq > 16000) return;
      ring(freq, at, level * loudness, seconds * length, pan);
      ring(freq + 2.5 + n * 1.5, at, level * loudness * 0.45, seconds * length * 0.9, -pan);
    });
  }

  /* Click: "ting!", then two tiny chimes skipping upwards */
  function open(i = 0) {
    if (!ready() || sample('open')) return;
    const n = i % 6;
    triangle(NOTES[n], { level: 0.34 });
    triangle(NOTES[n + 2], { at: 0.045, level: 0.16, length: 0.75, pan: -0.4 });
    triangle(NOTES[n + 3], { at: 0.085, level: 0.12, length: 0.65, pan: 0.45 });
  }

  /* Close: two soft taps stepping down */
  function close() {
    if (!ready() || sample('close')) return;
    triangle(NOTES[3], { level: 0.11, length: 0.45, pan: 0.25 });
    triangle(NOTES[0], { at: 0.06, level: 0.12, length: 0.6, pan: -0.25 });
  }

  /* Two seconds of soft, pink-ish noise, different in each ear */
  function breath() {
    const buffer = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let slow = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        slow = 0.96 * slow + 0.04 * white;
        data[i] = slow * 2.6 + white * 0.18;
      }
    }
    return buffer;
  }

  /*
   * Entrance, in three parts around the instant the moon forms (peak):
   *   wind      noise through sweeping filters, rising and circling from ear to ear, then blowing past
   *   shimmer   tiny bells, sparse at first and gathering, that scatter once the light opens
   *   bloom     a soft low push and a glowing chord, the loudest moment
   */
  function intro(peak) {
    if (!ready() || sample('intro')) return;
    const start = ctx.currentTime + 0.02;
    const hit = start + peak;
    const end = hit + 4.5;

    const out = gain(1);
    out.connect(master);
    out.connect(sky);

    // [filter type, sharpness, low Hz, peak Hz, settling Hz, loudness, fade after the peak in seconds]
    [
      ['bandpass', 0.8, 180, 950, 240, 1.5, 0.42], // body of the gust
      ['bandpass', 3.5, 420, 2600, 520, 1.1, 0.34], // the whistle inside it
      ['highpass', 0.5, 3500, 5200, 8500, 0.3, 0.6], // air
    ].forEach(([type, q, low, high, settle, loudness, fade], n) => {
      const wind = ctx.createBufferSource();
      wind.buffer = noise;
      wind.loop = true;
      const sweep = filter(type, low, q);
      sweep.frequency.setValueAtTime(low, start);
      sweep.frequency.exponentialRampToValueAtTime(high, hit);
      sweep.frequency.exponentialRampToValueAtTime(settle, hit + 1.8);
      const swell = gain(0);
      swell.gain.setValueAtTime(0.012, start);
      swell.gain.exponentialRampToValueAtTime(loudness * 0.24, start + peak * 0.5);
      swell.gain.exponentialRampToValueAtTime(loudness, hit);
      swell.gain.setTargetAtTime(0, hit + 0.04, fade);
      const gust = gain(1); // uneven, like real wind
      const flutter = ctx.createOscillator();
      flutter.frequency.setValueAtTime(2.2 + n * 0.9, start);
      flutter.frequency.linearRampToValueAtTime(6 + n, hit);
      flutter.connect(gain(0.28)).connect(gust.gain);
      const circle = ctx.createStereoPanner();
      const lean = n % 2 ? -1 : 1;
      circle.pan.setValueAtTime(-0.8 * lean, start);
      circle.pan.linearRampToValueAtTime(0.7 * lean, start + peak * 0.6);
      circle.pan.linearRampToValueAtTime(0, hit);
      circle.pan.linearRampToValueAtTime(-0.5 * lean, hit + 1.4);
      wind.connect(sweep).connect(swell).connect(gust).connect(circle).connect(out);
      [wind, flutter].forEach((node) => { node.start(start, n * 0.5); node.stop(end); });
    });

    const bell = (at, level) => {
      const note = NOTES[Math.floor(Math.random() * NOTES.length)] * (Math.random() < 0.4 ? 2 : 1);
      const pan = Math.random() * 1.6 - 0.8;
      ring(note, at, level, 0.09, pan, out);
      ring(note * 2.756, at, level * 0.3, 0.04, -pan, out);
    };
    for (let i = 0; i < 22; i++) bell(peak * Math.sqrt((i + Math.random()) / 22), 0.012 + 0.028 * (i / 22));
    for (let i = 0; i < 30; i++) {
      const after = 2.3 * (i / 30) ** 1.5;
      bell(peak + after + Math.random() * 0.05, 0.075 * Math.exp(-after / 1.1));
    }

    [587.33, 880, 1174.66, 1479.98, 1760, 2349.32].forEach((note, n) => {
      const pan = (n % 2 ? 1 : -1) * n * 0.14;
      ring(note, peak + n * 0.018, 0.12 / (1 + n * 0.3), 0.75, pan, out);
      ring(note * 1.003, peak + n * 0.018, 0.08 / (1 + n * 0.3), 0.6, -pan, out);
    });
    const push = ctx.createOscillator();
    const weight = gain(0);
    push.frequency.setValueAtTime(120, hit - 0.03);
    push.frequency.exponentialRampToValueAtTime(46, hit + 0.5);
    weight.gain.setValueAtTime(0, hit - 0.03);
    weight.gain.linearRampToValueAtTime(0.6, hit + 0.02);
    weight.gain.setTargetAtTime(0, hit + 0.02, 0.2);
    push.connect(weight).connect(out);
    push.start(hit - 0.03);
    push.stop(hit + 2);
  }

  /* Soft airy cloud-breeze sweep when ascending into (up = true) or descending from the clouds */
  function glide(up = true) {
    if (!ready() || !noise) return;
    const t = ctx.currentTime + 0.01;
    const dur = 0.85;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const sweep = filter('bandpass', up ? 280 : 1200, 1.2);
    sweep.frequency.setValueAtTime(up ? 280 : 1200, t);
    sweep.frequency.exponentialRampToValueAtTime(up ? 1350 : 260, t + dur * 0.72);
    const env = gain(0);
    env.gain.setValueAtTime(0.001, t);
    env.gain.exponentialRampToValueAtTime(up ? 0.34 : 0.26, t + dur * 0.36);
    env.gain.setTargetAtTime(0, t + dur * 0.45, 0.2);
    src.connect(sweep).connect(env).connect(sky);
    src.start(t, up ? 0.2 : 0.9);
    src.stop(t + dur + 0.6);
  }

  /* ---- Small game moments, all built from the same triangle ---- */
  // notes: [index into NOTES, seconds from now, loudness]
  const phrase = (notes, length = 1) => {
    if (!ready()) return;
    notes.forEach(([n, at, level], i) => triangle(NOTES[n], { at, level, length, pan: i % 2 ? 0.35 : -0.35 }));
  };
  const tap = () => phrase([[2, 0, 0.08]], 0.45);
  /* Kept to one or two quiet notes on purpose: these repeat, so they must never tire the ear */
  const unlock6 = (count) => phrase([[count - 1, 0, 0.09], [count + 1, 0.12, 0.06]], 1.2);
  const gift = () => phrase([[0, 0, 0.08], [2, 0.12, 0.08], [3, 0.24, 0.07]], 1.4);

  function setEnabled(on) {
    enabled = on;
    try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {}
    if (on) unlock();
    if (ctx) master.gain.setTargetAtTime(on ? VOLUME : 0, ctx.currentTime, 0.04);
  }

  return { prepare, wake, intro, open, close, glide, tap, unlock: unlock6, gift, setEnabled, get enabled() { return enabled; } };
})();
