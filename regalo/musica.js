// Música de cada nivel, hecha con el propio navegador (provisional).
// Nivel 1: piano suave y viento. Nivel 2: guitarra y agua. Nivel 3: cuerdas y campanitas. Final: caja de música.
const Musica = (() => {
  let ac, sal, eco, sig = 0, paso = 0, mudo = false, luz = 0, tema = 0; const fondo = [], cuerdas = {};
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // Do, Sol con bajo en Si, La menor, Fa
  const AC = [[48, 55, 64, 67, 72], [47, 55, 62, 67, 74], [45, 52, 60, 64, 72], [41, 53, 60, 65, 69]];
  const MEL = [76, 0, 79, 0, 76, 74, 0, 72, 74, 0, 71, 0, 67, 0, 0, 0, 72, 0, 76, 0, 74, 72, 0, 69, 69, 0, 72, 0, 67, 0, 0, 0];
  // Guitarra: Sol, Re con bajo en Fa#, Mi menor, Do
  const GU = [[43, 55, 59, 62, 67], [42, 57, 62, 66, 69], [40, 55, 59, 64, 67], [48, 55, 60, 64, 67]];
  const DED = [1, 3, 2, 4, 3, 2, 3, 2], MG = [74, 0, 0, 71, 0, 0, 67, 0, 69, 0, 0, 74, 0, 0, 0, 0, 71, 0, 0, 67, 0, 0, 64, 0, 64, 0, 67, 0, 72, 0, 71, 0];
  // Cuerdas: Re, La, Si menor, Sol
  const CU = [[50, 57, 62, 66], [45, 57, 61, 64], [47, 54, 62, 66], [43, 55, 59, 62]];
  const CA = [86, 0, 81, 0, 78, 0, 81, 0, 85, 0, 81, 0, 76, 0, 0, 0, 83, 0, 78, 0, 81, 0, 83, 0, 86, 0, 83, 0, 79, 0, 0, 0];
  // Caja de música: vals en Do
  const CJ = [[48, 64, 67], [45, 64, 69], [53, 65, 69], [43, 62, 71], [48, 64, 67], [45, 64, 69], [43, 65, 71], [48, 64, 72]];
  const MJ = [76, 0, 79, 0, 84, 0, 81, 0, 0, 0, 76, 0, 77, 0, 81, 0, 84, 0, 83, 0, 0, 0, 79, 0, 76, 0, 79, 0, 84, 0, 88, 0, 86, 0, 84, 0, 81, 0, 79, 0, 83, 0, 84, 0, 0, 0, 0, 0];
  function arco(n, t, v, d) { // cuerdas: entran y salen despacio
    const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1100 + luz * 180, t + d * 0.5); f.frequency.linearRampToValueAtTime(500, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d);
    const l = ac.createOscillator(), p = ac.createGain(); l.frequency.value = 4.6; p.gain.value = 4; l.connect(p); l.start(t); l.stop(t + d);
    for (const c of [-7, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = c; p.connect(o.detune); o.connect(f); o.start(t); o.stop(t + d + 0.05); }
    f.connect(g); g.connect(sal); g.connect(eco);
  }
  function campana(n, t, v) {
    for (const [m, a, d] of [[1, 1, 2.4], [2.76, 0.28, 1.1], [5.4, 0.1, 0.5]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(n) * m; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(sal); g.connect(eco); o.start(t); o.stop(t + d + 0.05); }
  }
  function nota(n, t, v, d = 2.6) { // piano
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(hz(n) * 5, t); f.frequency.exponentialRampToValueAtTime(hz(n) * 1.6, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    for (const [m, w, a] of [[1, 'triangle', 1], [2, 'sine', 0.35], [3.01, 'sine', 0.1]]) {
      const o = ac.createOscillator(), k = ac.createGain(); o.type = w; o.frequency.value = hz(n) * m; k.gain.value = a;
      o.connect(k).connect(f); o.start(t); o.stop(t + d + 0.05);
    }
    f.connect(g); g.connect(sal); g.connect(eco);
  }
  function cuerda(n, t, v) { // guitarra: una cuerda pulsada que se va apagando
    if (!cuerdas[n]) {
      const R = ac.sampleRate, P = R / hz(n), L = Math.floor(P - 0.5), fr = P - 0.5 - L, b = ac.createBuffer(1, R * 2.4 | 0, R), d = b.getChannelData(0); let l = 0;
      for (let i = 0; i <= L; i++) { l = l * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = l; }
      for (let i = L + 2; i < d.length; i++) { const a = d[i - L] * (1 - fr) + d[i - L - 1] * fr, c = d[i - L - 1] * (1 - fr) + d[i - L - 2 < 0 ? 0 : i - L - 2] * fr; d[i] = (a + c) * 0.498; }
      const m = R * 0.05 | 0; for (let i = 0; i < m; i++) d[d.length - 1 - i] *= i / m; cuerdas[n] = b;
    }
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = cuerdas[n]; f.type = 'lowpass'; f.frequency.value = 2600; g.gain.value = v;
    s.connect(f).connect(g); g.connect(sal); g.connect(eco); s.start(t);
  }
  function ruido(tipo, frec, q, vol, onda, vel) { // viento o agua
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), x = b.getChannelData(0); let l = 0;
    for (let i = 0; i < x.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.03; x[i] = l * 6; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), p = ac.createGain(), llave = ac.createGain();
    s.buffer = b; s.loop = true; f.type = tipo; f.frequency.value = frec; f.Q.value = q; g.gain.value = vol; llave.gain.value = 0;
    o.frequency.value = vel; p.gain.value = onda; o.connect(p).connect(g.gain); s.connect(f).connect(g).connect(llave).connect(sal); s.start(); o.start(); fondo.push(llave);
  }
  function gota(t) { const o = ac.createOscillator(), g = ac.createGain(), f = 500 + Math.random() * 700; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.02, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(sal); g.connect(eco); o.start(t); o.stop(t + 0.15); }
  function seguir() {
    if (ac.state !== 'running') return;
    if (sig < ac.currentTime) sig = ac.currentTime + 0.05;
    while (sig < ac.currentTime + 0.6) {
      const k = paso % 8, c = (paso >> 3) % 4;
      // Tranquila: pocas notas, con aire entre ellas. Cada destello solo agrega un toque, nunca la llena.
      const v2 = (paso >> 5) % 2, hum = Math.random() * 0.03;
      if (tema === 0) {
        const a = AC[c];
        if (k === 0) nota(a[0], sig, 0.1, 5.5);
        if (k === 4) nota(a[2], sig + hum, 0.042, 4);
        if (k === 6 && luz > 1) nota(a[3], sig + hum, 0.03, 3.5);
        const m = MEL[paso % 32]; if (m && k % 4 === 0 && !(v2 && c % 2)) nota(m, sig + hum, 0.08, 4.5);
        sig += 0.56;
      } else if (tema === 3) {
        const b = paso % 6, a = CJ[(paso / 6 | 0) % 8], m = MJ[paso % 48];
        if (b === 0) campana(a[0] + 12, sig, 0.042); if (m && b % 2 === 0) campana(m, sig + hum, 0.076);
        sig += 0.38;
      } else if (tema === 2) {
        if (k === 0) CU[c].slice(0, 3).forEach((n, i) => arco(n, sig, i ? 0.025 : 0.04, 5.6));
        const m = CA[paso % 32]; if (m && k % 4 === 0) campana(m - 12, sig + hum, 0.062);
        if (luz > 2 && k === 6) campana(CU[c][2] + 12, sig + hum, 0.024);
        sig += 0.62;
      } else {
        const a = GU[c]; if (k === 0) cuerda(a[0], sig, 0.3);
        if (k === 2 || k === 4 || (k === 6 && luz > 1)) cuerda(a[DED[k]], sig + hum, 0.15);
        const m = MG[paso % 32]; if (m && k !== 0 && luz > 0 && !v2) cuerda(m, sig + hum, 0.2);
        if (Math.random() < 0.1) gota(sig + Math.random() * 0.3);
        sig += 0.44;
      }
      paso++;
    }
  }
  const ya = () => fondo.forEach((f, i) => f.gain.setTargetAtTime(i === tema ? 1 : 0, ac.currentTime, 0.6));
  const serie = (ns, e, v, d) => { if (ac) ns.forEach((n, i) => nota(n, ac.currentTime + i * e, v, d)); };
  return {
    empezar() {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); sal = ac.createGain(); sal.gain.value = mudo ? 0 : 0.9;
        const suave = ac.createBiquadFilter(), tope = ac.createDynamicsCompressor(); suave.type = 'lowpass'; suave.frequency.value = 3200; suave.Q.value = 0.3; tope.threshold.value = -9; tope.ratio.value = 4; sal.connect(suave).connect(tope).connect(ac.destination);
        const n = ac.sampleRate * 2.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
        eco = ac.createConvolver(); eco.buffer = b; const g = ac.createGain(); g.gain.value = 0.3; eco.connect(g).connect(sal);
        ruido('bandpass', 420, 0.6, 0.06, 0.035, 0.07); ruido('bandpass', 900, 0.5, 0.09, 0.025, 0.15); ruido('bandpass', 320, 0.8, 0.03, 0.015, 0.06); ya(); setInterval(seguir, 150);
      }
      ac.resume().catch(() => {});
    },
    tema(n) { tema = n; paso = 0; if (ac) { sig = ac.currentTime + 0.5; ya(); } },
    luz(n) { luz = n; },
    destello() { serie([72, 76, 79, 84, 88].map(n => n + [0, -5, 2, 0][tema]), 0.11, 0.06, 2); },
    piedra() { serie([36, 43], 0.02, 0.12, 0.4); },
    madera() { serie([43, 50], 0.5, 0.12, 0.3); },
    agua() { if (ac) for (let i = 0; i < 9; i++) gota(ac.currentTime + i * 0.05); },
    salto() { serie([67 + luz * 2], 0, 0.022, 0.4); },
    insignia() { serie([60, 64, 67, 72, 76, 79, 84], 0.16, 0.07, 3); },
    cerradura(n) { serie([36, 48], 0.03, 0.1, 0.4); serie([67, 72, 76].slice(0, n).map(v => v + 12), 0.12, 0.06, 1.6); },
    bajito(v) { if (ac && !mudo) sal.gain.setTargetAtTime(v ? 0.2 : 0.9, ac.currentTime, 0.3); },
    mudo(v) { mudo = v; if (ac) sal.gain.setTargetAtTime(v ? 0 : 0.9, ac.currentTime, 0.1); },
    dormir() { if (ac) ac.suspend().catch(() => {}); },
    despertar() { if (ac) ac.resume().catch(() => {}); }
  };
})();
