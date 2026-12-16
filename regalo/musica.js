// Fondo fijo de cada misión (aprobado por Camila 2026-12-15): sin melodía, nada que entre ni salga.
// Cada archivo dura 42 s y se repite entre los segundos 1 y 41, donde empalma exacto.
const Musica = (() => {
  const AQUI = (document.currentScript?.src || '').replace(/[^/]*$/, ''); // los sonidos están junto a este archivo, aunque lo use otra página
  const NOM = ['valle', 'rio', 'cumbre', 'cofre'], VOL = 0.75;
  // Notas del propio fondo de cada misión: con ellas se hacen los toques suaves al jugar
  const TONO = [[50, 57, 62], [55, 62, 67], [57, 64, 69], [53, 60, 65]];
  let ac, sal, eco, mudo = false, tema = 0, suena = null, pedido = -1; const bajados = {};
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const bajar = n => bajados[n] || (bajados[n] = fetch(AQUI + 'musica/' + NOM[n] + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete bajados[n]; return null; }));
  async function poner(n) {
    if (!ac || pedido === n) return; pedido = n;
    const d = await bajar(n), b = d && await ac.decodeAudioData(d.slice(0)).catch(() => null);
    if (pedido !== n) return;
    if (!b) { pedido = -1; return; }
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = 41; s.connect(g).connect(sal);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL, t + 3); s.start(t, 1);
    if (suena) { const v = suena; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.9); v.s.stop(t + 6); }
    suena = { s, g }; if (n < 3) bajar(n + 1);
  }
  function toque(n, v, d, en = 0) { // suave, como si el fondo creciera un instante
    if (!ac) return;
    const t = ac.currentTime + en, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.3); g.gain.setTargetAtTime(0, t + d * 0.3, d * 0.22);
    for (const c of [-5, 4]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + d * 2); }
    f.connect(g); g.connect(sal); g.connect(eco);
  }
  // Se calla sola al tocar fuera del juego, cambiar de pantalla o cerrarlo; vuelve al tocar el juego otra vez
  const callar = () => { if (ac) ac.suspend().catch(() => {}); }, volver = () => { if (ac && !document.hidden) ac.resume().catch(() => {}); };
  for (const e of ['blur', 'pagehide', 'freeze']) addEventListener(e, callar);
  document.addEventListener('freeze', callar);
  for (const e of ['focus', 'pageshow', 'pointerdown', 'keydown']) addEventListener(e, volver, true);
  return {
    empezar() {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); sal = ac.createGain(); sal.gain.value = mudo ? 0 : 0.9; sal.connect(ac.destination);
        const n = ac.sampleRate * 2.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
        eco = ac.createConvolver(); eco.buffer = b; const g = ac.createGain(); g.gain.value = 0.3; eco.connect(g).connect(sal);
      }
      ac.resume().catch(() => {}); poner(tema);
    },
    tema(n) { tema = n; poner(n); },
    luz() {},
    destello() { const a = TONO[tema]; toque(a[1], 0.03, 1.6); toque(a[2], 0.02, 1.8, 0.15); },
    piedra() { toque(TONO[tema][0], 0.04, 0.8); },
    madera() { toque(TONO[tema][0], 0.04, 0.8); },
    agua() { toque(TONO[tema][1], 0.025, 1.2); },
    salto() {},
    insignia() { TONO[tema].forEach((n, i) => toque(n, 0.028, 3, i * 0.3)); },
    cerradura() { const a = TONO[tema]; toque(a[0], 0.04, 1.4); toque(a[1], 0.022, 1.8, 0.2); },
    bajito(v) { if (ac && !mudo) sal.gain.setTargetAtTime(v ? 0.4 : 0.9, ac.currentTime, 0.6); },
    mudo(v) { mudo = v; if (ac) sal.gain.setTargetAtTime(v ? 0 : 0.9, ac.currentTime, 0.1); },
    dormir() { if (ac) ac.suspend().catch(() => {}); },
    despertar() { if (document.hasFocus()) volver(); }
  };
})();
