// Island Paradise — synthesized sound effects, ocean ambience and a gentle island tune (WebAudio, no files)
(function (IP) {
  const Au = {};
  IP.Audio = Au;
  let ac = null, master, sfxBus, musicBus, ambBus;
  let started = false;

  function ensure() {
    if (ac) return true;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0.18; musicBus.connect(master);
    ambBus = ac.createGain(); ambBus.gain.value = 0.22; ambBus.connect(master);
    Au.apply();
    return true;
  }
  Au.apply = function () {
    if (!ac) return;
    const s = IP.G.state().settings;
    sfxBus.gain.value = s.sfx ? 1 : 0;
    musicBus.gain.setTargetAtTime(s.music ? 0.18 : 0, ac.currentTime, 0.2);
    ambBus.gain.setTargetAtTime(s.music ? 0.22 : 0, ac.currentTime, 0.2);
  };

  // first user gesture unlocks audio
  Au.unlock = function () {
    if (!ensure()) return;
    if (ac.state === 'suspended') ac.resume();
    if (!started) { started = true; startOcean(); startMusic(); }
  };

  function tone(freq, dur, type = 'sine', vol = 0.3, when = 0, slide = 0, bus = sfxBus) {
    const t0 = ac.currentTime + when;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  let noiseBuf = null;
  function noise(dur, vol = 0.3, freq = 1200, q = 1, when = 0, type = 'bandpass') {
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ac.currentTime + when;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }

  Au.play = function (name) {
    if (!ac || ac.state !== 'running') return;
    switch (name.split(':')[0]) {
      case 'click': tone(880, 0.06, 'triangle', 0.12); break;
      case 'tick': tone(1200, 0.05, 'sine', 0.1); break;
      case 'error': tone(220, 0.12, 'square', 0.08); tone(180, 0.15, 'square', 0.08, 0.1); break;
      case 'swish': noise(0.18, 0.12, 2200, 0.7); break;
      case 'dig': noise(0.22, 0.35, 420, 0.9); tone(110, 0.15, 'sine', 0.2, 0, 0.6); break;
      case 'plant': tone(520, 0.08, 'sine', 0.15); tone(780, 0.1, 'sine', 0.12, 0.07); break;
      case 'harvest': tone(660, 0.08, 'triangle', 0.18); tone(990, 0.12, 'triangle', 0.16, 0.06); noise(0.12, 0.08, 3000, 1); break;
      case 'coin': tone(1320, 0.08, 'square', 0.06); tone(1760, 0.18, 'square', 0.06, 0.07); break;
      case 'cash': [988, 1319, 1568, 1976].forEach((f, i) => tone(f, 0.16, 'square', 0.05, i * 0.06)); break;
      case 'place': tone(300, 0.1, 'sine', 0.25, 0, 0.5); noise(0.1, 0.15, 800, 1); break;
      case 'remove': tone(400, 0.2, 'sawtooth', 0.06, 0, 0.4); break;
      case 'sparkle': [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, i * 0.05)); break;
      case 'levelup': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, i * 0.09)); break;
      case 'goal': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.08)); break;
      case 'open': tone(600, 0.06, 'sine', 0.1); tone(900, 0.08, 'sine', 0.08, 0.05); break;
      case 'moo': {
        const id = name.split(':')[1];
        if (id === 'cow' || id === 'water_buffalo') tone(150, 0.6, 'sawtooth', 0.06, 0, 0.8);
        else if (id === 'chicken' || id === 'duck') { tone(900, 0.06, 'square', 0.05); tone(1100, 0.08, 'square', 0.05, 0.08); }
        else if (id === 'pig') tone(260, 0.25, 'sawtooth', 0.06, 0, 0.6);
        else if (id === 'sheep' || id === 'black_sheep' || id === 'goat' || id === 'alpaca') tone(380, 0.4, 'sawtooth', 0.05, 0, 0.9);
        else tone(1400, 0.1, 'square', 0.05, 0, 1.3);
        tone(660, 0.08, 'triangle', 0.14, 0.15); tone(990, 0.12, 'triangle', 0.12, 0.21);
        break;
      }
    }
  };

  // ---- ocean: filtered noise with slow swell ----
  function startOcean() {
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
    const g = ac.createGain(); g.gain.value = 0.5;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.12;
    const lg = ac.createGain(); lg.gain.value = 0.4;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(ambBus);
    src.start(); lfo.start();
  }

  // ---- music: plucky pentatonic ukulele-ish loop, generated ----
  function pluck(freq, when, vol = 0.25, dur = 0.5) {
    const t0 = ac.currentTime + when;
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'square'; o.frequency.value = freq; o2.frequency.value = freq * 2;
    const g2 = ac.createGain(); g2.gain.value = 0.08;
    f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t0); f.frequency.exponentialRampToValueAtTime(500, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(musicBus);
    o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
  }
  function startMusic() {
    const scale = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
    const chords = [[0, 2, 4], [3, 5, 7], [4, 6, 1], [3, 5, 0]];
    const beat = 0.32;
    let bar = 0;
    const playBar = () => {
      if (!ac) return;
      const ch = chords[bar % chords.length];
      // strum pattern
      [0, 2, 3, 5, 6].forEach((b) => ch.forEach((n, j) => pluck(scale[n] / 2, b * beat + j * 0.015, 0.09, 0.4)));
      // melody
      const rnd = IP.rng(bar * 31 + 7);
      for (let b = 0; b < 8; b++) {
        if (rnd() < 0.42) continue;
        const n = ch[Math.floor(rnd() * 3)] + (rnd() < 0.5 ? 0 : 1);
        pluck(scale[Math.min(7, n)] * (rnd() < 0.3 ? 2 : 1), b * beat, 0.14, 0.5);
      }
      // soft bass
      tone(scale[ch[0]] / 4, beat * 3.5, 'sine', 0.12, 0, 0, musicBus);
      tone(scale[ch[0]] / 4, beat * 3.5, 'sine', 0.1, beat * 4, 0, musicBus);
      bar++;
      // 2 bars on, 2 bars rest every 8 bars to keep it breezy
      const rest = bar % 8 === 0 ? beat * 16 : 0;
      setTimeout(playBar, (beat * 8 + rest) * 1000);
    };
    playBar();
  }
})(window.IP);
