/* Refugio Diario: entrega la app y los audios privados solo a quien inició sesión y tiene acceso.
   Lo que ya se abrió queda guardado en el teléfono para usarlo sin internet. */
const V = 'refugio-v1';
const PRIV = 'refugio-privado';
const BASE = 'https://ucbalwnjcwjulipqeynq.supabase.co/storage/v1/object/authenticated/refugio/';
const KEY = 'sb_publishable_ZPhiNo2JRReFgbSPk90DhQ_kKBBOcRu';
const PUBLICOS = ['/', '/index.html', '/config.js', '/vendor/supabase.js', '/refugio-sesion.js', '/refugio-instalar.js', '/refugio-recordatorios.js', '/manifest.webmanifest', '/icono-192.png', '/icono-512.png'];
importScripts('/sw-recordatorios.js');
let TOKEN = null;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(PUBLICOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== PRIV).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function token() {
  if (TOKEN) return TOKEN;
  const r = await (await caches.open(PRIV)).match('/__sesion');
  return r ? (TOKEN = await r.text()) : null;
}
self.addEventListener('message', e => e.waitUntil(atender(e)));
async function atender(e) {
  const d = e.data || {};
  if (d.tipo === 'token') {
    TOKEN = d.token;
    await (await caches.open(PRIV)).put('/__sesion', new Response(d.token));
    if (falta) e.waitUntil(renovar());
  } else if (d.tipo === 'salir') {
    TOKEN = null;
    await caches.delete(PRIV);
  }
  if (d.tipo === 'guardada') { // ¿la app ya está en este teléfono?
    const c = await caches.open(PRIV), si = (await Promise.all(APP.map(n => c.match('/__p/' + n)))).every(Boolean);
    if (e.ports && e.ports[0]) e.ports[0].postMessage(si);
    return;
  }
  if (e.ports && e.ports[0]) e.ports[0].postMessage('ok');
}

/* La app se abre con lo guardado y la versión nueva se busca por detrás. Sus dos archivos se cambian
   juntos, para no mezclar versiones. Quien ya no tiene acceso: se quita la copia (y la app, al abrir, lo revisa). */
const APP = ['app/index.html', 'app/semana1.js'];
let falta = false, enCurso = null;
function vigente(t) {
  try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 > Date.now() + 5000; } catch (_) { return false; }
}
function renovar() {
  return enCurso = enCurso || (async () => {
    const t = await token();
    if (!t || !vigente(t)) { falta = true; return; } // se espera a que la app mande la sesión al día
    falta = false;
    try {
      const rs = await Promise.all(APP.map(n => fetch(BASE + n, { headers: { Authorization: 'Bearer ' + t, apikey: KEY } })));
      const c = await caches.open(PRIV);
      if (rs.some(r => [400, 401, 403, 404].includes(r.status))) { await Promise.all(APP.map(n => c.delete('/__p/' + n))); return; }
      if (!rs.every(r => r.ok)) return;
      const cuerpos = await Promise.all(rs.map(r => r.blob()));
      if (!TOKEN) return; // cerró sesión mientras descargaba
      await Promise.all(APP.map((n, i) => c.put('/__p/' + n, new Response(cuerpos[i], { headers: { 'Content-Type': tipoDe(n), 'Content-Length': String(cuerpos[i].size) } }))));
    } catch (_) { /* sin internet: sigue lo guardado */ }
  })().finally(() => { enCurso = null; });
}
const tipoDe = n => n.endsWith('.mp3') ? 'audio/mpeg' : n.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8';

/* Ruta pública → archivo privado */
function privado(path) {
  if (path === '/app/' || path === '/app/index.html') return 'app/index.html';
  if (path === '/app/semana1.js') return 'app/semana1.js';
  const m = path.match(/^\/app\/audio\/([a-z0-9_-]+\.mp3)$/i);
  return m ? 'audio/' + m[1] : null;
}

async function traer(nombre) {
  const cache = await caches.open(PRIV);
  const guardado = await cache.match('/__p/' + nombre);
  const t = await token();
  if (!t) return guardado || new Response('', { status: 401 });
  try {
    if (guardado && !nombre.startsWith('app/')) return guardado; // audios: se usan los guardados
    const r = await fetch(BASE + nombre, { headers: { Authorization: 'Bearer ' + t, apikey: KEY } });
    if (r.ok) {
      const tipo = tipoDe(nombre);
      const cuerpo = await r.blob();
      const resp = new Response(cuerpo, { headers: { 'Content-Type': tipo, 'Content-Length': String(cuerpo.size) } });
      await cache.put('/__p/' + nombre, resp.clone());
      return resp;
    }
    if (r.status === 400 || r.status === 401 || r.status === 403 || r.status === 404) {
      // Sin acceso: se quita la copia de la app (los datos del teléfono no se tocan).
      if (nombre.startsWith('app/')) await cache.delete('/__p/' + nombre);
      return new Response('', { status: 403 });
    }
    return guardado || r;
  } catch (_) {
    return guardado || new Response('', { status: 503 });
  }
}

/* El reproductor pide partes del audio (Range): se responden desde el archivo guardado. */
async function conRango(req, resp) {
  const rango = req.headers.get('range');
  if (!rango || !resp.ok) return resp;
  const blob = await resp.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(rango);
  const ini = m && m[1] ? +m[1] : 0;
  const fin = m && m[2] ? Math.min(+m[2], blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(ini, fin + 1), {
    status: 206,
    headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${ini}-${fin}/${blob.size}`, 'Content-Length': String(fin - ini + 1), 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  const nombre = privado(u.pathname);
  if (nombre) {
    e.respondWith((async () => {
      if (APP.includes(nombre)) {
        if (u.search === '?nueva') await renovar(); // la app pregunta si hay versión nueva
        const g = await (await caches.open(PRIV)).match('/__p/' + nombre);
        if (g) { if (e.request.mode === 'navigate') e.waitUntil(renovar()); return g; }
      }
      const r = await traer(nombre);
      if (r.status === 403 || r.status === 401) {
        if (e.request.mode === 'navigate') return Response.redirect('/?sin-acceso=1', 302);
        return r;
      }
      return nombre.startsWith('audio/') ? conRango(e.request, r) : r;
    })());
    return;
  }
  // Imágenes de la app: salen de lo guardado y se actualizan por detrás.
  if (u.pathname.startsWith('/app/img/')) {
    e.respondWith((async () => {
      const c = await caches.open(V), g = await c.match(e.request);
      const red = fetch(e.request).then(async r => { if (r.ok) await c.put(e.request, r.clone()); return r; });
      if (!g) return red;
      e.waitUntil(red.catch(() => {}));
      return g;
    })());
    return;
  }
  // Público: primero la red, si no hay internet, lo guardado.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && PUBLICOS.includes(u.pathname)) {
        const c = r.clone(); caches.open(V).then(k => k.put(e.request, c));
      }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/')))
  );
});
