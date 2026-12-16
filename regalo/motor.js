{
const $ = id => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const QUIEN = { estrella: 'Estrella', llama: 'Llama', lucero: 'Lucero', luciernaga: 'Luciérnaga', luna: 'Luna' };
const DIBUJO = {
  Pluma: '<path d="M4 20 15 9M6 18C4 10 10 4 20 4c0 10-5 15-13 13M10 14h5M13 11V7"/>',
  Puente: '<path d="M2.5 16Q12 6 21.5 16M2.5 16v4M21.5 16v4M7.5 12.3V18M12 11v7M16.5 12.3V18"/>',
  Estrella: '<path d="M12 3l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 17.1l-5.8 3.5 1.6-6.5-5.1-4.4 6.7-.5z"/>'
};

/* ---------- Imágenes ---------- */
const img = s => { const i = new Image(); i.src = 'img/' + s; return i; };
for (const n of NIVELES) { n.img = img(n.fondo); n.muros = n.rocas.concat(n.terrazas || []); }
const PENA = img('pena.jpg'), PERS = {}; for (const k in QUIEN) for (const v of ['p', 'f']) PERS[k + v] = img(`${k}-c${v}.webp`);

/* ---------- Estado ---------- */
let num = 0, N = NIVELES[0], sel = 'lucero', ver = 'p', modo = 'menu', t = 0, cam = 0, gris = 1, VW = 390, VH = 700, K = 1, ultimo = 0, resto = 0;
const j = {}, tecla = { i: 0, d: 0 }; let libres = 0, dest = [], pol = [], caidas = [], cielo = [], camY = 0, base = 0, bufer = 0, aviso = 0, pistaT = 0, alSeguir = null, velo = 0;
const de = (a, i) => a[Math.min(i, a.length - 1)];
function reinicia() {
  Object.assign(j, { x: 120, y: 0, vx: 0, vy: 0, mira: 1, piso: true, coy: 0, golpe: 0, and: 0, sobre: null, seguro: 120 });
  libres = 0; dest = N.dest.map(([x, y]) => ({ x, y, on: true })); for (const s of N.tramos) s.t = null; for (const p of N.pisos) p.on = null; cielo = []; camY = base = 0; pol = []; caidas = []; cam = 0; gris = N.gris; velo = tecla.i = tecla.d = bufer = 0; Musica.luz(0); cuenta();
}
const cuenta = () => $('cuenta').textContent = `${libres} de 5 ${N.cosas}`;
const enTierra = a => N.tierra.some(([p, q]) => a > p && a < q), enTramo = a => N.tramos.some(s => s.t !== null && a >= s.x - 1 && a <= s.x + s.w + 1);
const firme = a => enTierra(a) || enTramo(a);
const hay = p => !p.luz || libres >= p.luz;
const rafaga = () => N.viento && j.x > N.viento[0] && j.x < N.viento[1] ? Math.max(0, Math.sin(t * .9)) ** 2 : 0;

/* ---------- Movimiento ---------- */
const AN = 19;
function mover(dt) {
  t += dt; const dir = tecla.d - tecla.i, vmax = de(N.paso, libres);
  if (j.y < -5) j.vx = 0; else j.vx += (dir * vmax - rafaga() * 75 * (j.piso && !dir ? .35 : 1) - j.vx) * Math.min(1, dt * (j.piso ? 12 : 7));
  if (dir) j.mira = dir;
  for (const p of N.pisos) if (p.nube) {
    const a = p.px ?? p.x, s = (Math.sin(t * .75) + 1) / 2; p.px = p.x + s * (p.ir || 0); p.hh = p.h + s * (p.sube || 0);
    if (j.sobre === p) { j.x += p.px - a; j.y = p.hh; }
  }
  bufer -= dt; j.coy = j.piso ? .12 : j.coy - dt;
  if (bufer > 0 && j.coy > 0) { j.vy = Math.sqrt(2 * G * de(N.salto, libres)); j.piso = false; j.sobre = null; j.coy = bufer = 0; j.golpe = -.6; Musica.salto(); polvo(6); }
  // a los lados
  j.x = Math.max(30, Math.min(N.largo - 30, j.x + j.vx * dt));
  for (const r of N.muros) if (j.y < r.h - 4 && j.x + AN > r.x && j.x - AN < r.x + r.w) {
    const der = j.x > r.x + r.w / 2; j.x = der ? r.x + r.w + AN : r.x - AN; j.vx = 0;
    if (r.g && !der && libres < 5) di(libres === 4 ? 'Todavía te pesa 1 piedra. Busca el destello que falta.' : `Todavía te pesan ${5 - libres} piedras. Busca los destellos que faltan.`);
  }
  // arriba y abajo
  const antes = j.y, caia = j.vy; j.vy -= G * dt; j.y += j.vy * dt; let suelo = antes >= -4 && (firme(j.x - 9) || firme(j.x + 9)) ? 0 : -999, sobre = null;
  if (j.vy <= 0) {
    for (const p of N.pisos) if (hay(p)) { const px = p.px ?? p.x, h = p.hh ?? p.h; if (j.x + 12 > px && j.x - 12 < px + p.w && antes >= h - 4 && h > suelo) { suelo = h; sobre = p; } }
    for (const r of N.muros) if (j.x + AN > r.x && j.x - AN < r.x + r.w && antes >= r.h - 6 && r.h > suelo) { suelo = r.h; sobre = r; }
  }
  if (j.y <= suelo && j.vy <= 0) { if (!j.piso && caia < -260) { j.golpe = 1; polvo(8); } j.y = suelo; j.vy = 0; j.piso = true; j.sobre = sobre; } else { j.piso = false; j.sobre = null; }
  if (j.piso && !sobre && enTierra(j.x - 45) && enTierra(j.x + 45)) j.seguro = j.x;
  if (j.y < -95) { // el agua devuelve a la orilla, sin perder nada
    agua(j.x); Musica.agua(); Object.assign(j, { x: j.seguro, y: 0, vx: 0, vy: 0, piso: true }); velo = 1;
    di(libres < 5 ? 'El río te devolvió a la orilla. Busca el tablón que falta.' : 'El río te devolvió a la orilla. Inténtalo otra vez.');
  }
  j.golpe *= Math.exp(-dt * 9); if (j.piso && Math.abs(j.vx) > 20) j.and += dt * Math.abs(j.vx) / 17;
  // lo que se recoge
  for (const d of dest) if (d.on && Math.hypot(d.x - j.x, d.y - (j.y + 50)) < 56) { d.on = false; chispas(d.x, d.y); toma(); break; }
  const atras = dest.find(d => d.on && d.x < j.x - VW); if (atras && t > aviso + 14 && j.piso) { aviso = t; di(N.aviso); }
  if (j.x > N.meta && libres === 5 && j.piso && modo === 'juego') carta(N.cierre[0], N.cierre[1], 'Recibir mi insignia', () => { Musica.insignia(); gana(); });
}
function particulas(dt) {
  for (const p of pol) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; p.v -= dt; } pol = pol.filter(p => p.v > 0);
  for (const p of caidas) {
    p.vy -= 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vx * dt * .05; p.v -= dt;
    if (p.y < 0) { p.y = 0; if (!p.son) { Musica.piedra(); p.son = 1; } p.vy = p.vy < -120 ? p.vy * -.35 : 0; p.vx *= .6; }
  }
  caidas = caidas.filter(p => p.v > 0); gris += ((5 - libres) / 5 * N.gris - gris) * Math.min(1, dt * 1.3); velo = Math.max(0, velo - dt * 1.6);
}
function polvo(n) { for (let i = 0; i < n; i++) pol.push({ x: j.x + (Math.random() - .5) * 30, y: j.y + 3, vx: (Math.random() - .5) * 90, vy: 20 + Math.random() * 40, g: 60, v: .5, m: .5, c: '245,236,210', s: 3.5 }); }
function agua(a) { for (let i = 0; i < 22; i++) pol.push({ x: a + (Math.random() - .5) * 40, y: -18, vx: (Math.random() - .5) * 190, vy: 120 + Math.random() * 220, g: 620, v: .8, m: .8, c: '214,236,240', s: 5 }); }
function chispas(x, y) { for (let i = 0; i < 26; i++) { const a = Math.random() * PI2, f = 40 + Math.random() * 150; pol.push({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, g: 70, v: 1, m: 1, c: '255,214,110', s: 4 }); } }

/* ---------- Mensajes ---------- */
function carta(arr, txt, btn, fn, piedras) {
  const [chico, grande] = Array.isArray(arr) ? arr : ['', arr]; modo = 'carta'; suelta();
  $('carr').textContent = chico; $('carr').hidden = !chico; $('cgr').textContent = grande; $('ctxt').textContent = txt; $('ctxt').className = piedras ? 'ch' : ''; $('cbtn').textContent = btn;
  $('cpie').replaceChildren(...(piedras || []).map(p => { const s = document.createElement('span'); s.textContent = p; return s; })); $('cpie').hidden = !piedras || !piedras.length;
  alSeguir = fn; $('velo').hidden = false;
}
$('cbtn').onclick = () => { $('velo').hidden = true; modo = 'juego'; const f = alSeguir; alSeguir = null; if (f) f(); };
function toma() {
  const [n, m] = N.textos[libres]; Musica.destello();
  carta(N.letra(libres + 1, n), m, N.boton, () => {
    if (N.mochila) caidas.push({ x: j.x - j.mira * 22, y: j.y + 62, vx: -j.mira * 130, vy: 330, r: 0, v: 3.5 });
    const s = N.tramos[libres]; if (N.noche) cielo.push({ t, x: j.x - cam, y: suelo() - j.y - 60 });
    if (s) { Object.assign(s, { t, ox: j.x - s.x - s.w / 2, oy: j.y + 60 }); Musica.madera(); }
    libres++; cuenta(); Musica.luz(libres); di(libres < 5 ? Array.isArray(N.luego) ? N.luego[libres - 1] : N.luego : N.todos);
  });
}
function di(s) { const p = $('pista'); if (p.textContent === s && t < pistaT) return; p.textContent = s; p.classList.add('ver'); pistaT = t + 3.4; }

/* ---------- Dibujo ---------- */
const cv = $('c'), x = cv.getContext('2d');
function medida() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
  const e = Math.min(r.width / 390, r.height / 600); cv.width = r.width * d; cv.height = r.height * d; VW = r.width / e; VH = r.height / e; K = e * d;
}
const ojo = new ResizeObserver(medida); ojo.observe(cv); medida();
const suelo = () => VH - Math.min(190, VH * .27) + camY;
function pintar() {
  if (N.alto) { base = j.piso || j.y < base ? j.y : Math.max(base, j.y - 170); camY += (Math.max(0, base - 70) - camY) * .06; } // la cámara sube con la montaña
  const gy = suelo(), Y = y => gy - y, obj = Math.max(0, Math.min(N.largo - VW, j.x - VW * .42 + j.mira * 22)); cam += (obj - cam) * .07;
  x.setTransform(K, 0, 0, K, 0, 0);
  if (N.img.complete && N.img.naturalWidth) { // paisaje lejano, espejado para que no se note la unión
    const h = VH * (N.alto ? 1.2 : 1.02), sube = N.alto ? -VH * .19 * (1 - Math.min(1, camY / N.alto)) : 0, w = h * N.img.naturalWidth / N.img.naturalHeight, o = cam * .22;
    for (let i = Math.floor(o / w); i * w < o + VW; i++) { x.save(); x.translate(i * w - o, 0); if (i % 2) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(N.img, 0, sube, w + .6, h); x.restore(); }
  } else { x.fillStyle = '#EDE4CF'; x.fillRect(0, 0, VW, VH); }
  // el paisaje recupera el color a medida que se avanza
  if (!N.noche) {
    x.globalCompositeOperation = 'saturation'; x.fillStyle = `rgba(128,128,128,${gris * .5})`; x.fillRect(0, 0, VW, VH); x.globalCompositeOperation = 'source-over';
    x.fillStyle = `rgba(92,94,104,${gris * .13})`; x.fillRect(0, 0, VW, VH);
  }
  const luz = 1 - gris / N.gris; if (luz > .4) { const a = N.noche ? VW * .5 : VW * .75, b = N.noche ? VH * .42 : 90, g = x.createRadialGradient(a, b, 10, a, b, VW); g.addColorStop(0, `rgba(255,224,140,${(luz - .4) * .9})`); g.addColorStop(1, 'rgba(255,224,140,0)'); x.fillStyle = g; x.fillRect(0, 0, VW, VH); }
  for (let i = 0; i < 4; i++) { // neblina
    const L = VW + 620, a = ((i * 260 + (calma ? 0 : t * 9) - cam * .4) % L + L) % L - 310, g = x.createRadialGradient(0, 0, 5, 0, 0, 190); g.addColorStop(0, `rgba(255,253,246,${N.noche ? .16 : .22 + gris * .3})`); g.addColorStop(1, 'rgba(255,253,246,0)');
    x.save(); x.translate(a, VH * (.34 + i * .07)); x.scale(1, .22); x.fillStyle = g; x.fillRect(-190, -190, 380, 380); x.restore();
  }
  if (N.noche) { x.fillStyle = `rgba(14,18,56,${gris ** 2 * .42})`; x.fillRect(0, 0, VW, VH); }
  x.save(); x.translate(-cam, 0); const se = (a, w) => a + w > cam - 40 && a < cam + VW + 40;
  if (N.tramos.length) rio(gy);
  for (const [a, b] of N.tierra) if (se(a, b - a)) N.terrazas ? terraza(a, b, gy) : orilla(a, b, gy);
  if (N.tramos.length) puente(gy, se);
  for (const r of N.terrazas || []) if (se(r.x, r.w)) terraza(r.x, r.x + r.w, Y(r.h));
  for (const p of N.pisos) if (!p.luz) { const px = p.px ?? p.x; if (se(px, p.w)) x.drawImage(p.img, px - 15, Y(p.hh ?? p.h) - 21, p.img.lw, p.img.lh); }
  for (const r of N.rocas) if (se(r.x, r.w)) x.drawImage(r.img, r.x - 20, Y(r.h) - 13, r.img.lw, r.img.lh);
  if (se(N.meta, 220)) letrero(N.meta + 90, Y(Math.max(0, ...(N.terrazas || []).map(r => r.h))));
  if (N.noche) { // la noche cubre el mundo; lo que tiene luz propia va encima
    x.fillStyle = `rgba(18,22,62,${gris * .5})`; x.fillRect(cam, 0, VW, VH); constela();
    for (const p of N.pisos) if (p.luz && se(p.x, p.w)) {
      if (hay(p)) { p.on ??= t; x.globalAlpha = Math.min(1, (t - p.on) / .9 + .1) * (calma ? 1 : .93 + Math.sin(t * 2 + p.x) * .07); x.drawImage(p.img, p.x - 15, Y(p.h) - 21, p.img.lw, p.img.lh); x.globalAlpha = 1; }
      else { x.strokeStyle = 'rgba(255,240,190,.34)'; x.lineWidth = 2; x.setLineDash([4, 8]); caja(p.x, Y(p.h), p.w, 16, 8); x.stroke(); x.setLineDash([]); }
    }
  }
  for (const d of dest) if (d.on && se(d.x - 40, 80)) destello(d.x, Y(d.y + (calma ? 0 : Math.sin(t * 2 + d.x) * 5)));
  for (const p of caidas) { x.globalAlpha = Math.min(1, p.v); x.save(); x.translate(p.x, Y(p.y) - 8); x.rotate(p.r); piedra(0, 0, 11); x.restore(); x.globalAlpha = 1; }
  personaje(gy);
  for (const p of pol) { x.fillStyle = `rgba(${p.c},${p.v / p.m * .9})`; x.beginPath(); x.arc(p.x, Y(p.y), p.s * (p.v / p.m), 0, PI2); x.fill(); }
  x.restore();
  const f = rafaga(); if (f > .05) { // viento sobre el río
    x.strokeStyle = `rgba(255,255,255,${f * .7})`; x.lineWidth = 2.5; x.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = VW + 120 - (t * 330 + i * 173) % (VW + 300), b = gy - 40 - i * 37; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + 35, b - 9, a + 65, b + 9, a + 100, b - 2); x.stroke(); }
  }
  if (velo) { x.fillStyle = `rgba(226,240,240,${velo * .9})`; x.fillRect(0, 0, VW, VH); }
}
function terraza(a, b, y) {
  const c = Math.max(a, cam - 60), d = Math.min(b, cam + VW + 60), r = 12; x.save(); x.beginPath(); x.moveTo(a, y + r); x.quadraticCurveTo(a, y + 1, a + r, y + 1); x.lineTo(b, y + 1); x.lineTo(b, VH + 10); x.lineTo(a, VH + 10); x.closePath(); x.clip();
  x.fillStyle = '#55553A'; x.fillRect(c, y, d - c, VH); // la misma pintura de la montaña, espejada para que no se note la unión
  if (PENA.complete && PENA.naturalWidth) for (let i = Math.floor(c / 520); i * 520 < d; i++) for (let k = 0; y + k * 280 < VH; k++) if (y + k * 280 > -280) {
    x.save(); x.translate(i * 520, y + k * 280); if (i & 1) { x.translate(520, 0); x.scale(-1, 1); } if (k & 1) { x.translate(0, 280); x.scale(1, -1); } x.drawImage(PENA, 0, 0, 520.6, 280.6); x.restore();
  }
  for (const [w, al] of [[44, .12], [22, .18], [8, .3]]) { x.strokeStyle = `rgba(52,46,64,${al})`; x.lineWidth = w; x.beginPath(); x.moveTo(a, y); x.lineTo(a, VH); x.stroke(); }
  x.restore(); x.save(); x.beginPath(); x.rect(a - 3, y - 60, b - a + 3, 160); x.clip(); for (let i = Math.floor(c / 720); i * 720 < d; i++) x.drawImage(CESPED, i * 720, y - 26, 720.5, 80); x.restore();
}
const FIGURA = [[-92, 62], [-46, 31], [0, 0], [46, 31], [92, 62]]; // el techo del Refugio
function astro(a, b, r, al = 1) {
  const g = x.createRadialGradient(a, b, 1, a, b, r * 3.4); g.addColorStop(0, `rgba(255,236,170,${.85 * al})`); g.addColorStop(1, 'rgba(255,226,140,0)'); x.fillStyle = g; x.fillRect(a - r * 4, b - r * 4, r * 8, r * 8);
  x.fillStyle = `rgba(255,252,234,${al})`; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .4 : r, h = i * Math.PI / 4; x.lineTo(a + Math.sin(h) * q, b - Math.cos(h) * q); } x.closePath(); x.fill();
}
function constela() {
  x.save(); x.translate(cam, 0);
  for (let i = 0; i < 34; i++) { const s = calma ? .7 : .55 + Math.sin(t * (1 + i % 5 * .3) + i * 2) * .45; x.fillStyle = `rgba(255,250,230,${s * gris * .8})`; x.beginPath(); x.arc((i * .618 + .07) % 1 * VW, 12 + (i * .755 + .3) % 1 * 210, .8 + i % 3 * .5, 0, PI2); x.fill(); }
  const en = i => [VW / 2 + FIGURA[i][0], 152 + FIGURA[i][1]], va = s => calma ? 1 : Math.min(1, (t - s.t) / 1.3); x.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const [a, b] = en(i), s = cielo[i], p = s ? va(s) : 0;
    if (i) { const [c, d] = en(i - 1); x.strokeStyle = p === 1 ? 'rgba(255,248,214,.95)' : 'rgba(255,250,230,.3)'; x.lineWidth = p === 1 ? 2.6 : 1.5; x.setLineDash(p === 1 ? [] : [3, 7]); x.beginPath(); x.moveTo(c, d); x.lineTo(a, b); x.stroke(); x.setLineDash([]); }
    if (!s) { x.strokeStyle = 'rgba(255,250,230,.55)'; x.lineWidth = 1.5; x.setLineDash([3, 4]); x.beginPath(); x.arc(a, b, 6, 0, PI2); x.stroke(); x.setLineDash([]); }
  }
  cielo.forEach((s, i) => { const [a, b] = en(i), p = va(s), q = 1 - (1 - p) ** 3; astro(s.x + (a - s.x) * q, s.y + (b - s.y) * q - Math.sin(p * Math.PI) * 30, 20 - q * 8 + (calma ? 0 : Math.sin(t * 3 + i) * .8)); });
  x.restore();
}
function rio(gy) {
  const c = calma ? 0 : t * 16, d = ((c % 720) + 720) % 720; for (let i = Math.floor((cam - d) / 720); i * 720 + d < cam + VW; i++) x.drawImage(AGUA, i * 720 + d, gy + 16, 720.5, 300);
  x.lineCap = 'round'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { // brillos
    const a = Math.floor(cam / 60) * 60 - 60 + (i % 9) * 60 + (i * 37 % 50), b = gy + 34 + Math.floor(i / 9) * 46 + (i * 23 % 30), s = calma ? .5 : (Math.sin(t * 1.6 + a * .31 + i) + 1) / 2;
    x.strokeStyle = `rgba(255,255,255,${s * .55})`; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 11, b - 4, a + 24 * s + 8, b); x.stroke();
  }
}
function orilla(a, b, gy) {
  const borde = () => { x.beginPath(); x.moveTo(a, gy - 34); x.lineTo(b, gy - 34); x.lineTo(b, gy + 2); x.quadraticCurveTo(b + 7, gy + 26, b - 7, gy + 56); x.quadraticCurveTo(b - 16, gy + 100, b - 4, gy + 150); x.lineTo(b - 14, gy + 330); x.lineTo(a + 14, gy + 330); x.lineTo(a + 4, gy + 150); x.quadraticCurveTo(a + 16, gy + 100, a + 7, gy + 56); x.quadraticCurveTo(a - 7, gy + 26, a, gy + 2); x.closePath(); };
  x.save(); borde(); x.clip(); const i0 = Math.max(Math.floor(a / 720), Math.floor(cam / 720)); for (let i = i0; i * 720 < Math.min(b, cam + VW); i++) x.drawImage(SUELO, i * 720, gy - 26, 720.5, 300);
  if (N.tramos.length) for (const [w, al] of [[60, .16], [34, .25], [14, .4]]) { x.strokeStyle = `rgba(122,88,50,${al})`; x.lineWidth = w; for (const e of [a, b]) { x.beginPath(); x.moveTo(e, gy + 12); x.quadraticCurveTo(e + (e === a ? 12 : -12), gy + 90, e, gy + 330); x.stroke(); } }
  x.restore();
}
function poste(a, gy) { x.fillStyle = '#8A6540'; x.strokeStyle = '#5E4226'; x.lineWidth = 1.5; caja(a - 6, gy - 50, 12, 108, 4); x.fill(); x.stroke(); x.fillStyle = '#B98D5B'; caja(a - 8, gy - 56, 16, 9, 4); x.fill(); x.stroke(); }
function puente(gy, se) {
  for (const s of N.tramos) if (se(s.x, s.w)) {
    const e = s.x + s.w, puesto = s.t !== null, pis = puesto && !j.sobre && j.piso && j.x > s.x && j.x < e ? 2.5 : 0;
    x.strokeStyle = puesto ? '#C9A871' : 'rgba(255,252,240,.55)'; x.lineWidth = puesto ? 4 : 2.5; x.setLineDash(puesto ? [] : [7, 7]); x.beginPath(); x.moveTo(s.x, gy - 42); x.quadraticCurveTo(s.x + s.w / 2, gy - 14, e, gy - 42); x.stroke();
    if (!puesto) { x.strokeStyle = 'rgba(255,252,240,.9)'; caja(s.x + 8, gy - 2, s.w - 16, 18, 6); x.stroke(); x.setLineDash([]); continue; }
    x.setLineDash([]); const p = calma ? 1 : Math.min(1, (t - s.t) / .7), q = 1 - (1 - p) ** 3; // el tablón viaja desde las manos hasta su lugar
    x.save(); x.translate(s.x + s.w / 2 + s.ox * (1 - q), gy - s.oy * (1 - q) - Math.sin(p * Math.PI) * 40 + pis); x.rotate((1 - q) * .5); x.scale(.4 + q * .6, .4 + q * .6); x.drawImage(TABLON, -TABLON.lw / 2, -8, TABLON.lw, TABLON.lh); x.restore();
  }
  for (const [, b] of N.tierra) for (const s of N.tramos) if (s.x === b && se(b - 10, 660)) for (let k = 0; k < N.tramos.length; k++) { const r = N.tramos[k]; if (r.x >= b && N.tramos.slice(N.tramos.indexOf(s), k + 1).every((q, i, l) => !i || q.x === l[i - 1].x + l[i - 1].w)) { if (r.x === b) poste(b, gy); poste(r.x + r.w, gy); } }
}
function piedra(a, b, r) {
  x.fillStyle = '#77727F'; x.strokeStyle = 'rgba(62,58,72,.55)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(a, b, r, r * .82, .3, 0, PI2); x.fill(); x.stroke();
  x.fillStyle = 'rgba(214,210,216,.5)'; x.beginPath(); x.ellipse(a - r * .3, b - r * .3, r * .42, r * .25, -.5, 0, PI2); x.fill();
}
function destello(a, b) {
  const p = calma ? 1 : 1 + Math.sin(t * 3 + a) * .1, g = x.createRadialGradient(a, b, 2, a, b, 46 * p); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(.35, 'rgba(255,216,110,.62)'); g.addColorStop(1, 'rgba(255,216,110,0)'); x.fillStyle = g; x.fillRect(a - 52, b - 52, 104, 104);
  x.save(); x.translate(a, b);
  if (N.tramos.length) { x.rotate(-.22 + (calma ? 0 : Math.sin(t + a) * .08)); x.drawImage(TABLON, 0, 0, TABLON.width * .36, TABLON.height, -38, -12, 76, 25); x.restore(); return; }
  x.rotate(calma ? 0 : Math.sin(t + a) * .25); x.scale(p, p); x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6.5 : 20, h = i * Math.PI / 4; x.lineTo(Math.sin(h) * r, -Math.cos(h) * r); }
  x.closePath(); x.fillStyle = '#FFF6D2'; x.strokeStyle = '#DB9F2B'; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke(); x.fill(); x.restore();
}
function letrero(a, gy) {
  x.save(); x.translate(a, gy); x.font = '600 19px Fredoka, sans-serif'; const m = Math.max(46, x.measureText(N.letrero).width / 2 + 12);
  x.fillStyle = '#8A6540'; x.fillRect(-5, -92, 10, 98); x.fillStyle = '#B98D5B'; x.strokeStyle = '#6E4E2E'; x.lineWidth = 2; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(-m, -106); x.lineTo(m, -108); x.lineTo(m + 19, -88); x.lineTo(m, -67); x.lineTo(-m + 1, -69); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#2F2A24'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(N.letrero, 2, -87); x.restore();
}
function caja(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function personaje(gy) {
  const im = PERS[sel + ver]; if (!im.complete || !im.naturalWidth) return; const h = 114, w = h * im.naturalWidth / im.naturalHeight;
  if (j.piso) { x.fillStyle = 'rgba(50,55,25,.24)'; x.beginPath(); x.ellipse(j.x, gy - j.y + 3, 25, 5, 0, 0, PI2); x.fill(); }
  const paso = j.piso && Math.abs(j.vx) > 20 && tecla.d !== tecla.i ? Math.sin(j.and) : 0, sy = 1 - j.golpe * .13 + (calma ? 0 : Math.sin(t * 2.4) * .012), q = N.mochila ? 5 - libres : 0;
  x.save(); if (j.y < -2) { x.beginPath(); x.rect(j.x - 100, gy - 400, 200, 424); x.clip(); } // se hunde detrás del agua
  x.translate(j.x, gy - j.y - Math.abs(paso) * 6); x.scale(j.mira * (2 - sy), sy); x.rotate(paso * .075 + (j.piso ? 0 : -.05) + q * .014 - rafaga() * j.mira * .07);
  if (N.mochila) { // se desinfla a medida que pesa menos
    x.save(); x.translate(-25, -44 - libres * 1.2); const pos = [[-7, -24], [6, -26], [-1, -34], [-12, -33], [9, -37]]; for (let i = 0; i < q; i++) piedra(...pos[i], 8.5);
    const b = 13 + q * 1.1; x.fillStyle = '#A56A42'; x.strokeStyle = '#6E4329'; x.lineWidth = 2; caja(-b, -22, b * 2, 38 + q, 10); x.fill(); x.stroke(); x.fillStyle = '#C08A5C'; caja(-b + 4, -4, b * 2 - 8, 14, 5); x.fill(); x.stroke(); x.restore();
  }
  x.drawImage(im, -w / 2, -h * .95, w, h); x.restore();
}

/* ---------- Reloj ---------- */
function cuadro(ms) {
  const dt = Math.min(.05, (ms - ultimo) / 1000 || 0); ultimo = ms;
  if (modo !== 'menu') {
    if (modo === 'juego') { resto += dt; while (resto >= 1 / 120) { resto -= 1 / 120; if (modo !== 'juego') break; mover(1 / 120); } if (t > pistaT) $('pista').classList.remove('ver'); }
    particulas(dt); pintar();
  }
  requestAnimationFrame(cuadro);
}

/* ---------- Mandos ---------- */
function suelta() { tecla.i = tecla.d = bufer = 0; for (const b of document.querySelectorAll('.mandos .ap')) b.classList.remove('ap'); }
const brinca = () => { if (modo === 'juego') bufer = .14; };
for (const [id, k] of [['izq', 'i'], ['der', 'd'], ['salta', 0]]) {
  const b = $(id), fin = () => { b.classList.remove('ap'); if (k) tecla[k] = 0; };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} if (modo !== 'juego') return; b.classList.add('ap'); if (k) tecla[k] = 1; else brinca(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, fin);
}
addEventListener('contextmenu', e => e.preventDefault());
const MAPA = { ArrowLeft: 'i', a: 'i', A: 'i', ArrowRight: 'd', d: 'd', D: 'd' };
addEventListener('keydown', e => { if (modo !== 'juego') return; if (MAPA[e.key]) { tecla[MAPA[e.key]] = 1; e.preventDefault(); } else if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { e.preventDefault(); if (!e.repeat) brinca(); } });
addEventListener('keyup', e => { if (MAPA[e.key]) tecla[MAPA[e.key]] = 0; });
addEventListener('blur', suelta);
document.addEventListener('visibilitychange', () => { if (document.hidden) { suelta(); Musica.dormir(); } else Musica.despertar(); });

/* ---------- Pantallas ---------- */
function ir(p) { for (const s of ['portada', 'elegir', 'insignia', 'cofre', 'regalo']) $(s).hidden = s !== p; $('hud').hidden = p !== 'juego'; $('velo').hidden = true; modo = p === 'juego' ? 'juego' : 'menu'; }
function arranca(n) {
  num = n; N = NIVELES[n]; $('tit').textContent = N.titulo; $('pista').classList.remove('ver'); reinicia(); Musica.tema(n); ir('juego'); medida(); pintar();
  carta(N.hola[0], N.hola[1], N.hola[2], () => di(N.pista), N.mochila ? N.textos.map(p => p[0]) : []);
  $('ctxt').className = 'ch';
}
const dib = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${DIBUJO[k]}</svg>`;
function gana() {
  const [nom, txt, btn] = N.insignia; $('meda').innerHTML = dib(nom); $('ganaste').textContent = `¡Ganaste la insignia ${nom}!`; $('gtxt').textContent = txt;
  $('tres').innerHTML = Object.keys(DIBUJO).map((k, i) => `<div><div class="meda ${i > num ? 'no' : ''}">${i > num ? '' : dib(k)}</div>${k}</div>`).join('');
  $('sigue').hidden = !btn; $('sigue').textContent = btn; $('insignia').style.setProperty('--foto', `url(img/${N.fondo})`); ir('insignia');
}
const fig = (k, v) => `<img src="img/${k}-c${v}.webp" alt="">`;
$('todos').innerHTML = [['luna', 'f'], ['estrella', 'p'], ['lucero', 'f'], ['llama', 'p'], ['luciernaga', 'f']].map(a => fig(...a)).join('');
function elige() {
  $('dos').innerHTML = [['p', 'Con pañuelo'], ['f', 'Con flor']].map(([v, n]) => `<button data-v="${v}" class="${v === ver ? 'si' : ''}" aria-pressed="${v === ver}">${fig(sel, v)}${n}</button>`).join('');
  $('fila').innerHTML = Object.keys(QUIEN).map(k => `<button data-k="${k}" class="${k === sel ? 'si' : ''}" aria-pressed="${k === sel}" aria-label="${QUIEN[k]}">${fig(k, ver)}</button>`).join('');
  $('nom').textContent = QUIEN[sel]; $('caminar').textContent = 'Caminar con ' + QUIEN[sel];
}
$('dos').onclick = e => { const b = e.target.closest('button'); if (b) { ver = b.dataset.v; elige(); } };
$('fila').onclick = e => { const b = e.target.closest('button'); if (b) { sel = b.dataset.k; elige(); } };
$('empezar').onclick = () => { Musica.empezar(); ir('elegir'); };
$('caminar').onclick = () => { Musica.empezar(); arranca(0); };
$('directo').onclick = () => { Musica.empezar(); alCofre(); }; // solo mientras se revisa el juego
const alCofre = () => { Musica.luz(5); Musica.tema(3); Final.empezar(dib, `img/${sel}-c${ver}.webp`); ir('cofre'); };
$('sigue').onclick = () => num < 2 ? arranca(num + 1) : alCofre(); $('rotra').onclick = () => ir('portada'); $('otra').onclick = () => arranca(num); $('casa').onclick = () => ir('portada');
let mudo = false;
$('son').onclick = $('cson').onclick = () => { mudo = !mudo; Musica.mudo(mudo); $('raya').toggleAttribute('hidden', !mudo); $('son').setAttribute('aria-pressed', mudo); $('son').setAttribute('aria-label', mudo ? 'Poner la música' : 'Quitar la música'); $('cson').lastChild.textContent = mudo ? 'Sin música' : 'Caja de música'; };
elige(); reinicia(); requestAnimationFrame(cuadro);

/* Solo para revisar el juego en el computador */
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.prueba = { j, tecla, brinca, mover, particulas, pintar, arranca, ver: () => ({ x: j.x | 0, y: j.y | 0, libres, modo, num, t: +t.toFixed(1), texto: $('velo').hidden ? '' : $('ctxt').textContent, pista: $('pista').textContent }) };
}
