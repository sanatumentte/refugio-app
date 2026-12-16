// Pincel de acuarela: dibuja el suelo, las islas, las rocas, el agua y los tablones.
const PI2 = Math.PI * 2, G = 2100;
let semilla = 7;
const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * 2); c.height = Math.ceil(h * 2); const x = c.getContext('2d'); x.scale(2, 2); c.lw = w; c.lh = h; return [c, x]; };
function borde(x, p, j) { // contorno suave, un poco irregular
  const q = p.map(([a, b]) => [a + (az() - .5) * j, b + (az() - .5) * j]), n = q.length;
  const m = i => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2];
  x.beginPath(); x.moveTo(...m(0)); for (let i = 1; i <= n; i++) x.quadraticCurveTo(...q[i % n], ...m(i)); x.closePath();
}
function acuarela(x, p, base, osc, cla, [a, b, w, h], j = 5) {
  x.save(); x.fillStyle = base; borde(x, p, 0); x.fill();
  x.globalAlpha = .28; for (const c of [osc, cla, base]) { x.fillStyle = c; borde(x, p, j); x.fill(); }
  x.globalAlpha = 1; borde(x, p, 0); x.clip();
  for (let i = 0; i < w * h / 260; i++) { x.globalAlpha = .05 + az() * .09; x.fillStyle = az() < .55 ? osc : cla; x.beginPath(); x.ellipse(a + az() * w, b + az() * h, 5 + az() * 22, 3 + az() * 9, az() * 3, 0, PI2); x.fill(); }
  x.globalAlpha = .3; x.strokeStyle = osc; x.lineWidth = 3; borde(x, p, 1.5); x.stroke(); x.restore();
}
function matas(x, x0, x1, y, n, esc = 1) {
  x.lineWidth = 1.6; x.globalAlpha = .8; x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = x0 + az() * (x1 - x0), y0 = typeof y === 'function' ? y(a) : y; x.strokeStyle = ['#5F7136', '#76893F', '#8FA04F', '#A9B368'][az() * 4 | 0];
    for (let k = -1; k < 2; k++) { x.beginPath(); x.moveTo(a + k * 2, y0 + 3); x.quadraticCurveTo(a + k * 3, y0 - 5 * esc, a + k * 6 + az() * 3, y0 - (7 + az() * 8) * esc); x.stroke(); }
  }
  x.globalAlpha = 1;
}
function flor(x, a, y, c) {
  x.fillStyle = c; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(a + Math.cos(k * 1.257) * 3, y + Math.sin(k * 1.257) * 3, 2.3, 0, PI2); x.fill(); }
  x.fillStyle = '#F2CF72'; x.beginPath(); x.arc(a, y, 1.8, 0, PI2); x.fill();
}

const SUELO = (() => { // tramo de 720 que se repite sin costura
  const [c, x] = lienzo(720, 300), y = a => 26 + Math.sin(a / 720 * PI2) * 2 + Math.sin(a / 720 * PI2 * 3) * 2;
  x.beginPath(); x.moveTo(0, 300); for (let a = 0; a <= 720; a += 8) x.lineTo(a, y(a)); x.lineTo(720, 300); x.closePath();
  const g = x.createLinearGradient(0, 20, 0, 300); g.addColorStop(0, '#A3AF62'); g.addColorStop(.22, '#8B9950'); g.addColorStop(1, '#66763C');
  x.save(); x.fillStyle = g; x.fill(); x.clip();
  for (let i = 0; i < 420; i++) {
    const a = az() * 720, b = 34 + az() * 270, w = 12 + az() * 52, h = 3 + az() * 8; x.globalAlpha = .04 + az() * .09; x.fillStyle = ['#53632F', '#C3C885', '#74854A', '#B79F62'][az() * 4 | 0];
    for (const d of [-720, 0, 720]) { x.beginPath(); x.ellipse(a + d, b, w, h, 0, 0, PI2); x.fill(); }
  }
  x.restore(); x.globalAlpha = .45; x.strokeStyle = '#5F7136'; x.lineWidth = 2.5; x.beginPath(); for (let a = 0; a <= 720; a += 8) x.lineTo(a, y(a)); x.stroke();
  matas(x, 8, 712, y, 90); matas(x, 8, 712, a => y(a) + 22 + (a * 7 % 60), 60, 1.2);
  for (let i = 0; i < 12; i++) { const a = 14 + az() * 690; flor(x, a, y(a) + 6 + az() * 50, ['#F4C9C2', '#FFF6E2', '#CFC3E6'][i % 3]); }
  return c;
})();
for (const p of NIVELES.flatMap(n => n.pisos)) {
  const w = p.w, [c, x] = lienzo(w + 30, 92), u = k => w * k + 15; p.img = c;
  if (p.luz) { // escalón de luz
    const g = x.createRadialGradient(u(.5), 30, 4, u(.5), 30, w * .56); g.addColorStop(0, 'rgba(255,232,150,.85)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    x.save(); x.translate(0, 15); x.scale(1, .5); x.fillStyle = g; x.fillRect(0, -60, w + 30, 180); x.restore();
    acuarela(x, [[15, 25], [u(.2), 20], [u(.8), 20], [w + 15, 25], [w + 13, 35], [u(.8), 40], [u(.2), 40], [17, 35]], '#FBE08E', '#E2A93B', '#FFF9DF', [0, 14, w + 30, 32], 2);
    x.fillStyle = '#FFFDF0'; for (let i = 0; i < 7; i++) { x.globalAlpha = .6 + az() * .4; x.beginPath(); x.arc(u(.1 + az() * .8), 24 + az() * 12, 1 + az() * 1.6, 0, PI2); x.fill(); } x.globalAlpha = 1; continue;
  }
  if (p.nube) {
    for (const [k, y, r] of [[.12, 46, 17], [.3, 38, 23], [.52, 34, 27], [.73, 39, 22], [.9, 46, 16]]) {
      const g = x.createRadialGradient(u(k) - 5, y - 9, 2, u(k), y, r * 1.12); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.72, '#F4F1EC'); g.addColorStop(1, 'rgba(196,206,214,.75)');
      x.fillStyle = g; x.beginPath(); x.arc(u(k), y, r, 0, PI2); x.fill();
    }
    x.fillStyle = '#F7F4EF'; x.beginPath(); x.ellipse(u(.5), 49, w * .46, 13, 0, 0, PI2); x.fill();
    x.globalAlpha = .12; x.fillStyle = '#8FA0AE'; for (let i = 0; i < 16; i++) { x.beginPath(); x.ellipse(u(.15 + az() * .7), 52 + az() * 7, 8 + az() * 16, 3, 0, 0, PI2); x.fill(); } x.globalAlpha = 1; continue;
  }
  acuarela(x, [[14, 24], [u(.3), 19], [u(.7), 20], [w + 16, 24], [w + 12, 40], [u(.8), 58], [u(.6), 74], [u(.42), 84], [u(.25), 62], [17, 42]], '#B08B5C', '#7A5A36', '#D8BD8C', [0, 14, w + 30, 76]);
  acuarela(x, [[10, 22], [u(.25), 15], [u(.75), 16], [w + 20, 22], [w + 18, 34], [u(.8), 31], [u(.62), 40], [u(.45), 32], [u(.22), 41], [12, 33]], '#97A659', '#62743A', '#C0CA84', [0, 10, w + 30, 34], 3);
  matas(x, 18, w + 12, 20, w / 9 | 0);
}
for (const r of NIVELES.flatMap(n => n.rocas)) {
  const w = r.w, h = r.h - (r.b || 0), [c, x] = lienzo(w + 40, h + 30), u = k => w * k + 20, v = k => h * k + 16; r.img = c;
  acuarela(x, [[12, v(1)], [10, v(.6)], [u(.06), v(.2)], [u(.2), 10], [u(.5), 13], [u(.8), 9], [u(.97), v(.24)], [w + 30, v(.75)], [w + 26, h + 18]], '#8B8792', '#4E4A58', '#C9C5CB', [0, 8, w + 40, h + 20]);
  x.globalAlpha = .35; x.fillStyle = '#4E4A58'; borde(x, [[u(.62), 18], [u(.93), v(.4)], [w + 26, h + 12], [u(.55), h + 14], [u(.7), v(.55)]], 3); x.fill();
  x.globalAlpha = .6; x.fillStyle = '#7F9A58'; for (let i = 0; i < w / 14; i++) { x.beginPath(); x.ellipse(14 + az() * (w + 14), h + 14 - az() * 10, 12, 6, 0, 0, PI2); x.fill(); }
  matas(x, 8, w + 32, h + 18, w / 9 | 0, 1.1);
}

const CESPED = (() => { // borde de pasto que va encima de la piedra
  const [c, x] = lienzo(720, 80), y = a => 26 + Math.sin(a / 720 * PI2 * 2) * 1.5;
  for (const [k, col, al] of [[17, '#4E5023', .4], [12, '#6F6D2F', .75], [6, '#8F8C42', 1]]) {
    x.globalAlpha = al; x.fillStyle = col; x.beginPath(); x.moveTo(0, y(0)); for (let a = 0; a <= 720; a += 8) x.lineTo(a, y(a));
    for (let a = 720; a >= 0; a -= 8) x.lineTo(a, y(a) + k + Math.sin(a / 720 * PI2 * 9 + k) * k * .3 + Math.sin(a / 720 * PI2 * 23) * k * .22); x.closePath(); x.fill();
  }
  x.globalAlpha = 1; matas(x, 8, 712, y, 100); for (let i = 0; i < 7; i++) { const a = 20 + az() * 680; flor(x, a, y(a) + 5, ['#FFF6E2', '#CFC3E6'][i % 2]); }
  return c;
})();
const AGUA = (() => { // tramo de 720 que se repite sin costura
  const [c, x] = lienzo(720, 300), g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#A9C8C6'); g.addColorStop(.25, '#7FA9AC'); g.addColorStop(1, '#4F7C86'); x.fillStyle = g; x.fillRect(0, 0, 720, 300);
  for (let i = 0; i < 300; i++) {
    const a = az() * 720, b = az() * 300, w = 24 + az() * 80, h = 2 + az() * 7; x.globalAlpha = .05 + az() * .1; x.fillStyle = ['#E3F0EC', '#4B7781', '#93BBBB', '#6E9C8C'][az() * 4 | 0];
    for (const d of [-720, 0, 720]) { x.beginPath(); x.ellipse(a + d, b, w, h, 0, 0, PI2); x.fill(); }
  }
  return c;
})();
const TABLON = (() => { // un tramo de puente: siete tablas
  const [c, x] = lienzo(212, 30);
  for (let i = 0; i < 7; i++) { const a = 2 + i * 30; acuarela(x, [[a, 5], [a + 14, 3 + az() * 2], [a + 28, 5], [a + 29, 14], [a + 28, 24], [a + 14, 25 + az() * 2], [a, 24], [a - 1, 14]], ['#B07A48', '#A66F40', '#BB8753'][i % 3], '#6E4526', '#DDB27C', [a - 2, 2, 33, 26], 2); }
  x.globalAlpha = .55; x.fillStyle = '#7A4E2B'; x.fillRect(2, 20, 208, 4); x.globalAlpha = .9; x.fillStyle = '#4E3118'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(17 + i * 30, 22, 1.6, 0, PI2); x.fill(); } x.globalAlpha = 1;
  return c;
})();
